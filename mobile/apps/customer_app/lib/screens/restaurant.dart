import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'shell.dart';

/// Restaurant menu: hero cover, info card, sticky category chips and the dish list.
class RestaurantScreen extends StatefulWidget {
  const RestaurantScreen({super.key, required this.r});
  final Restaurant r;
  @override
  State<RestaurantScreen> createState() => _RestaurantScreenState();
}

class _RestaurantScreenState extends State<RestaurantScreen> {
  final _scroll = ScrollController();
  final _keys = <GlobalKey>[];
  int _cat = 0;

  Restaurant get r => widget.r;

  @override
  void initState() {
    super.initState();
    _keys.addAll(List.generate(r.menu.length, (_) => GlobalKey()));
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  void _jump(int i) {
    setState(() => _cat = i);
    final ctx = _keys[i].currentContext;
    if (ctx != null) Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 450), curve: Curves.easeOutCubic, alignmentPolicy: ScrollPositionAlignmentPolicy.explicit, alignment: 0.02);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: QzColors.surface0,
      bottomNavigationBar: const SafeArea(top: false, child: CartBar()),
      body: CustomScrollView(controller: _scroll, slivers: [
        SliverAppBar(
          pinned: true,
          expandedHeight: 230,
          backgroundColor: QzColors.surface0,
          leading: Padding(padding: const EdgeInsets.all(6), child: _Circle(icon: const BackButtonIcon(), onTap: () => Navigator.pop(context))),
          actions: [
            ListenableBuilder(
              listenable: app,
              builder: (_, _) => _Circle(
                icon: Icon(app.favorites.contains(r.id) ? Icons.favorite_rounded : Icons.favorite_border_rounded, color: app.favorites.contains(r.id) ? QzColors.danger600 : QzColors.ink),
                onTap: () => app.toggleFavorite(r.id),
              ),
            ),
            const SizedBox(width: 6),
            _Circle(icon: const Icon(Icons.ios_share_rounded), onTap: () => showQzSnack(context, context.tr('rest.linkCopied'))),
            const SizedBox(width: 10),
          ],
          flexibleSpace: FlexibleSpaceBar(
            collapseMode: CollapseMode.parallax,
            background: Hero(tag: 'cover-${r.id}', child: QzImage(r.cover)),
          ),
        ),
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 18, 20, 4),
            child: FadeSlideIn(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Expanded(child: Text(r.name.of(context), style: Theme.of(context).textTheme.headlineSmall)),
                  if (r.homeChef) Tag(context.tr('rest.homeChef'), color: QzColors.saffron700, background: QzColors.saffron50, icon: Icons.soup_kitchen_rounded),
                ]),
                const SizedBox(height: 4),
                Text('${r.tagline.of(context)} · ${r.area.of(context)}', style: const TextStyle(color: QzColors.inkMuted)),
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  decoration: BoxDecoration(color: QzColors.surface50, borderRadius: BorderRadius.circular(QzRadius.md), border: Border.all(color: QzColors.border)),
                  child: IntrinsicHeight(
                    child: Row(children: [
                      _Stat(icon: Icons.star_rounded, color: QzColors.saffron500, value: r.rating.toStringAsFixed(1), label: context.tr('rest.ratings', {'n': '${r.ratingCount}'})),
                      const VerticalDivider(),
                      _Stat(icon: Icons.schedule_rounded, color: QzColors.brand600, value: '${r.etaMin}', label: context.tr('rest.mins')),
                      const VerticalDivider(),
                      _Stat(
                        icon: Icons.two_wheeler_rounded,
                        color: QzColors.success600,
                        value: r.freeDelivery ? context.tr('common.free') : formatPkr(context, r.deliveryFee),
                        label: context.tr('fees.delivery'),
                      ),
                    ]),
                  ),
                ),
                if (r.dealPercent > 0) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(gradient: QzColors.saffronGradient, borderRadius: BorderRadius.circular(QzRadius.md)),
                    child: Row(children: [
                      const Icon(Icons.local_offer_rounded, color: QzColors.navy900),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(context.tr('rest.dealBanner', {'n': '${r.dealPercent}'}), style: const TextStyle(fontWeight: FontWeight.w800, color: QzColors.navy900)),
                      ),
                    ]),
                  ),
                ],
                if (!r.isOpen) ...[
                  const SizedBox(height: 12),
                  QzCard(
                    color: QzColors.warning50,
                    border: false,
                    child: Row(children: [
                      const Icon(Icons.nightlight_round, color: QzColors.warning600),
                      const SizedBox(width: 10),
                      Expanded(child: Text(context.tr('rest.closedNote'), style: const TextStyle(color: QzColors.warning600, fontWeight: FontWeight.w700))),
                    ]),
                  ),
                ],
                const SizedBox(height: 4),
                Text(context.tr('rest.minOrder', {'amount': formatPkr(context, r.minOrder)}), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
              ]),
            ),
          ),
        ),
        SliverPersistentHeader(
          pinned: true,
          delegate: _ChipsHeader(
            child: Container(
              color: QzColors.surface0,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 9),
                itemCount: r.menu.length,
                itemBuilder: (_, i) => Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  child: Pressable(
                    onTap: () => _jump(i),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 250),
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        gradient: i == _cat ? QzColors.brandGradient : null,
                        color: i == _cat ? null : QzColors.surface100,
                        borderRadius: BorderRadius.circular(99),
                        boxShadow: i == _cat ? QzShadow.glow : null,
                      ),
                      child: Text(r.menu[i].name.of(context), style: TextStyle(fontWeight: FontWeight.w800, color: i == _cat ? Colors.white : QzColors.ink)),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        for (var c = 0; c < r.menu.length; c++) ...[
          SliverToBoxAdapter(
            key: _keys[c],
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 18, 20, 6),
              child: Text(r.menu[c].name.of(context), style: Theme.of(context).textTheme.titleLarge),
            ),
          ),
          SliverList.separated(
            itemCount: r.menu[c].items.length,
            separatorBuilder: (_, _) => const Divider(indent: 20, endIndent: 20),
            itemBuilder: (_, i) => _MenuTile(r: r, item: r.menu[c].items[i]),
          ),
        ],
        const SliverToBoxAdapter(child: SizedBox(height: 40)),
      ]),
    );
  }
}

class _ChipsHeader extends SliverPersistentHeaderDelegate {
  _ChipsHeader({required this.child});
  final Widget child;
  @override
  double get minExtent => 56;
  @override
  double get maxExtent => 56;
  @override
  Widget build(BuildContext context, double shrinkOffset, bool overlapsContent) => Material(elevation: overlapsContent ? 2 : 0, child: child);
  @override
  bool shouldRebuild(_ChipsHeader old) => true;
}

class _Circle extends StatelessWidget {
  const _Circle({required this.icon, required this.onTap});
  final Widget icon;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Pressable(
        onTap: onTap,
        child: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(color: Colors.white, shape: BoxShape.circle, boxShadow: QzShadow.card),
          child: IconTheme(data: const IconThemeData(color: QzColors.ink, size: 21), child: icon),
        ),
      );
}

class _Stat extends StatelessWidget {
  const _Stat({required this.icon, required this.color, required this.value, required this.label});
  final IconData icon;
  final Color color;
  final String value;
  final String label;
  @override
  Widget build(BuildContext context) => Expanded(
        child: Column(children: [
          Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(icon, size: 18, color: color),
            const SizedBox(width: 4),
            Text(value, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16)),
          ]),
          const SizedBox(height: 2),
          Text(label, style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
        ]),
      );
}

class _MenuTile extends StatelessWidget {
  const _MenuTile({required this.r, required this.item});
  final Restaurant r;
  final MenuItem item;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: r.isOpen ? () => showItemSheet(context, r, item) : null,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Wrap(spacing: 6, runSpacing: 4, children: [
                if (item.popular) Tag(context.tr('menu.popular'), color: QzColors.saffron700, background: QzColors.saffron50, icon: Icons.local_fire_department_rounded),
                if (item.spicy) Tag(context.tr('menu.spicy'), color: QzColors.danger600, background: QzColors.danger50),
              ]),
              if (item.popular || item.spicy) const SizedBox(height: 6),
              Text(item.name.of(context), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
              const SizedBox(height: 3),
              Text(item.desc.of(context), maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 13, height: 1.35)),
              const SizedBox(height: 8),
              Text(
                item.options.isEmpty ? formatPkr(context, item.price) : context.tr('menu.from', {'amount': formatPkr(context, item.price)}),
                style: const TextStyle(fontWeight: FontWeight.w900, color: QzColors.brand600, fontSize: 15),
              ),
            ]),
          ),
          const SizedBox(width: 14),
          SizedBox(
            width: 112,
            height: 112,
            child: Stack(clipBehavior: Clip.none, children: [
              Hero(tag: 'dish-${item.id}', child: QzImage(item.image, radius: 16, width: 112, height: 112)),
              PositionedDirectional(
                bottom: -10,
                start: 0,
                end: 0,
                child: Center(
                  child: ListenableBuilder(
                    listenable: app,
                    builder: (context, _) {
                      final q = app.qtyOf(item.id);
                      if (!r.isOpen) return const SizedBox.shrink();
                      if (q > 0 && item.options.isEmpty) {
                        return Container(
                          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(99), boxShadow: QzShadow.card),
                          padding: const EdgeInsets.all(3),
                          child: QtyStepper(qty: q, compact: true, onChanged: (n) => app.bumpSimple(item, r, n - q)),
                        );
                      }
                      return Pressable(
                        haptic: true,
                        onTap: () => item.options.isEmpty ? addWithGuard(context, CartLine(item: item, restaurant: r)) : showItemSheet(context, r, item),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 7),
                          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(99), border: Border.all(color: QzColors.brand600, width: 1.4), boxShadow: QzShadow.card),
                          child: Text(q > 0 ? context.tr('menu.addMore', {'n': '$q'}) : context.tr('menu.add'),
                              style: const TextStyle(color: QzColors.brand600, fontWeight: FontWeight.w900)),
                        ),
                      );
                    },
                  ),
                ),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Adds to the cart, asking first if the cart holds another restaurant's items.
Future<void> addWithGuard(BuildContext context, CartLine line) async {
  if (!app.canAddFrom(line.restaurant)) {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(context.tr('cart.replaceTitle')),
        content: Text(context.tr('cart.replaceBody', {'name': app.cartRestaurant!.name.of(context)})),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(context.tr('common.cancel'))),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: Text(context.tr('cart.replace'))),
        ],
      ),
    );
    if (ok != true) return;
    app.add(line, replace: true);
  } else {
    app.add(line);
  }
  if (context.mounted) showQzSnack(context, context.tr('cart.added', {'name': line.item.name.of(context)}));
}

/// Bottom sheet for a dish: photo, required/optional option groups, note, quantity.
void showItemSheet(BuildContext context, Restaurant r, MenuItem item) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: false,
    clipBehavior: Clip.antiAlias,
    builder: (_) => _ItemSheet(r: r, item: item, host: context),
  );
}

class _ItemSheet extends StatefulWidget {
  const _ItemSheet({required this.r, required this.item, required this.host});
  final Restaurant r;
  final MenuItem item;
  /// The page that opened the sheet; still mounted after the sheet closes.
  final BuildContext host;
  @override
  State<_ItemSheet> createState() => _ItemSheetState();
}

class _ItemSheetState extends State<_ItemSheet> {
  late final _picked = <int, Set<int>>{
    for (var g = 0; g < widget.item.options.length; g++) g: widget.item.options[g].required ? {0} : <int>{},
  };
  final _note = TextEditingController();
  int _qty = 1;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  List<OptionChoice> get _choices => [
        for (final e in _picked.entries)
          for (final c in e.value) widget.item.options[e.key].choices[c],
      ];

  int get _total => (widget.item.price + _choices.fold<int>(0, (s, c) => s + c.extra)) * _qty;

  @override
  Widget build(BuildContext context) {
    final item = widget.item;
    return DraggableScrollableSheet(
      expand: false,
      initialChildSize: item.options.isEmpty ? 0.62 : 0.86,
      maxChildSize: 0.94,
      minChildSize: 0.4,
      builder: (_, scroll) => Column(children: [
        Expanded(
          child: ListView(controller: scroll, padding: EdgeInsets.zero, children: [
            Stack(children: [
              Hero(tag: 'dish-${item.id}', child: QzImage(item.image, height: 240, width: double.infinity)),
              Positioned(
                top: 10,
                left: 0,
                right: 0,
                child: Center(child: Container(width: 44, height: 5, decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.85), borderRadius: BorderRadius.circular(9)))),
              ),
            ]),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 18, 20, 8),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(item.name.of(context), style: Theme.of(context).textTheme.headlineSmall),
                const SizedBox(height: 6),
                Text(item.desc.of(context), style: const TextStyle(color: QzColors.inkMuted, height: 1.45)),
                const SizedBox(height: 8),
                Text(formatPkr(context, item.price), style: const TextStyle(color: QzColors.brand600, fontWeight: FontWeight.w900, fontSize: 18)),
              ]),
            ),
            for (var g = 0; g < item.options.length; g++) ...[
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 8),
                child: Row(children: [
                  Expanded(child: Text(item.options[g].name.of(context), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
                  Tag(
                    item.options[g].required ? context.tr('menu.required') : context.tr('menu.optional'),
                    color: item.options[g].required ? QzColors.brand600 : QzColors.inkMuted,
                    background: item.options[g].required ? QzColors.brand50 : QzColors.surface100,
                  ),
                ]),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Column(children: [
                  for (var c = 0; c < item.options[g].choices.length; c++)
                    ChoiceTile(
                      multi: item.options[g].multi,
                      selected: _picked[g]!.contains(c),
                      title: item.options[g].choices[c].name.of(context),
                      trailing: item.options[g].choices[c].extra == 0 ? null : '+ ${formatPkr(context, item.options[g].choices[c].extra)}',
                      onTap: () => setState(() {
                        final s = _picked[g]!;
                        if (item.options[g].multi) {
                          s.contains(c) ? s.remove(c) : s.add(c);
                        } else {
                          s
                            ..clear()
                            ..add(c);
                        }
                      }),
                    ),
                ]),
              ),
            ],
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 20),
              child: TextField(
                controller: _note,
                maxLines: 2,
                decoration: InputDecoration(hintText: context.tr('menu.noteHint'), prefixIcon: const Icon(Icons.edit_note_rounded)),
              ),
            ),
          ]),
        ),
        Container(
          padding: EdgeInsets.fromLTRB(16, 12, 16, 12 + MediaQuery.paddingOf(context).bottom),
          decoration: BoxDecoration(color: Colors.white, boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.06), blurRadius: 12, offset: const Offset(0, -4))]),
          child: Row(children: [
            QtyStepper(qty: _qty, min: 1, onChanged: (q) => setState(() => _qty = q)),
            const SizedBox(width: 14),
            Expanded(
              child: GradientButton(
                label: context.tr('menu.addToCart'),
                trailing: formatPkr(context, _total),
                onPressed: () {
                  final line = CartLine(item: item, restaurant: widget.r, qty: _qty, choices: _choices, note: _note.text.trim());
                  Navigator.pop(context);
                  addWithGuard(widget.host, line);
                },
              ),
            ),
          ]),
        ),
      ]),
    );
  }
}
