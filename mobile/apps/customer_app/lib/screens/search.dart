import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import 'home.dart';

enum _Sort { recommended, rating, eta, fee }

/// Search restaurants and dishes, with quick filters, cuisine chips and sorting.
class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key, this.cuisine, this.standalone = false});
  final String? cuisine;
  final bool standalone;
  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final _q = TextEditingController();
  late String? _cuisine = widget.cuisine;
  final _filters = <String>{};
  _Sort _sort = _Sort.recommended;

  static const _filterKeys = ['free', 'deals', 'top', 'fast', 'open'];
  static const _recent = ['Biryani', 'Zinger', 'Nihari', 'Chai'];

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  bool _match(Restaurant r, String q) {
    if (q.isEmpty) return true;
    final l = q.toLowerCase();
    return r.name.en.toLowerCase().contains(l) ||
        r.name.ur.contains(q) ||
        r.cuisineIds.any((c) => c.contains(l)) ||
        r.allItems.any((i) => i.name.en.toLowerCase().contains(l) || i.name.ur.contains(q));
  }

  List<Restaurant> get _results {
    final q = _q.text.trim();
    final list = MockApi.restaurants.where((r) {
      if (!_match(r, q)) return false;
      if (_cuisine != null && !r.cuisineIds.contains(_cuisine)) return false;
      if (_filters.contains('free') && !r.freeDelivery) return false;
      if (_filters.contains('deals') && r.dealPercent == 0) return false;
      if (_filters.contains('top') && r.rating < 4.5) return false;
      if (_filters.contains('fast') && r.etaMin > 30) return false;
      if (_filters.contains('open') && !r.isOpen) return false;
      return true;
    }).toList();
    switch (_sort) {
      case _Sort.rating:
        list.sort((a, b) => b.rating.compareTo(a.rating));
      case _Sort.eta:
        list.sort((a, b) => a.etaMin.compareTo(b.etaMin));
      case _Sort.fee:
        list.sort((a, b) => a.deliveryFee.compareTo(b.deliveryFee));
      case _Sort.recommended:
        list.sort((a, b) => (b.isOpen ? 1 : 0).compareTo(a.isOpen ? 1 : 0));
    }
    return list;
  }

  void _pickSort() {
    showModalBottomSheet<void>(
      context: context,
      builder: (ctx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(context.tr('search.sortBy'), style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 14),
            for (final s in _Sort.values)
              ChoiceTile(
                selected: _sort == s,
                title: context.tr('search.sort.${s.name}'),
                onTap: () {
                  setState(() => _sort = s);
                  Navigator.pop(ctx);
                },
              ),
          ]),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final results = _results;
    final q = _q.text.trim();
    final dishes = q.length < 2
        ? const <({Restaurant r, MenuItem i})>[]
        : [
            for (final r in MockApi.restaurants)
              for (final i in r.allItems.where((i) => i.name.en.toLowerCase().contains(q.toLowerCase()) || i.name.ur.contains(q))) (r: r, i: i),
          ];

    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: widget.standalone,
        title: Text(_cuisine == null ? context.tr('search.title') : MockApi.cuisines.firstWhere((c) => c.id == _cuisine).name.of(context)),
      ),
      body: CustomScrollView(slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
            child: Row(children: [
              Expanded(
                child: TextField(
                  controller: _q,
                  autofocus: false,
                  onChanged: (_) => setState(() {}),
                  textInputAction: TextInputAction.search,
                  decoration: InputDecoration(
                    hintText: context.tr('search.hint'),
                    prefixIcon: const Icon(Icons.search_rounded, color: QzColors.brand600),
                    suffixIcon: q.isEmpty ? null : IconButton(onPressed: () => setState(_q.clear), icon: const Icon(Icons.close_rounded)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Pressable(
                onTap: _pickSort,
                child: Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.circular(QzRadius.md), boxShadow: QzShadow.glow),
                  child: const Icon(Icons.swap_vert_rounded, color: Colors.white),
                ),
              ),
            ]),
          ),
        ),
        SliverToBoxAdapter(
          child: SizedBox(
            height: 46,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
              children: [
                for (final f in _filterKeys)
                  Padding(
                    padding: const EdgeInsetsDirectional.only(end: 8),
                    child: FilterChip(
                      label: Text(context.tr('search.f.$f')),
                      selected: _filters.contains(f),
                      showCheckmark: false,
                      selectedColor: QzColors.brand600,
                      labelStyle: TextStyle(color: _filters.contains(f) ? Colors.white : QzColors.ink, fontWeight: FontWeight.w700),
                      onSelected: (v) => setState(() => v ? _filters.add(f) : _filters.remove(f)),
                    ),
                  ),
              ],
            ),
          ),
        ),
        SliverToBoxAdapter(
          child: SizedBox(
            height: 46,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
              children: [
                for (final c in MockApi.cuisines)
                  Padding(
                    padding: const EdgeInsetsDirectional.only(end: 8),
                    child: ChoiceChip(
                      avatar: CircleAvatar(backgroundImage: AssetImage(c.image, package: qzPackage)),
                      label: Text(c.name.of(context)),
                      selected: _cuisine == c.id,
                      showCheckmark: false,
                      selectedColor: QzColors.saffron50,
                      side: BorderSide(color: _cuisine == c.id ? QzColors.saffron500 : QzColors.border),
                      onSelected: (v) => setState(() => _cuisine = v ? c.id : null),
                    ),
                  ),
              ],
            ),
          ),
        ),
        if (q.isEmpty && _cuisine == null && _filters.isEmpty)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(context.tr('search.recent'), style: const TextStyle(fontWeight: FontWeight.w800)),
                const SizedBox(height: 8),
                Wrap(spacing: 8, runSpacing: 8, children: [
                  for (final r in _recent)
                    ActionChip(
                      avatar: const Icon(Icons.history_rounded, size: 18),
                      label: Text(r),
                      onPressed: () => setState(() => _q.text = r),
                    ),
                ]),
              ]),
            ),
          ),
        if (dishes.isNotEmpty) ...[
          SliverToBoxAdapter(child: SectionTitle(context.tr('search.dishes'))),
          SliverList.builder(
            itemCount: dishes.length,
            itemBuilder: (_, i) => ListTile(
              contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 2),
              leading: QzImage(dishes[i].i.image, width: 54, height: 54, radius: 12),
              title: Text(dishes[i].i.name.of(context), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(dishes[i].r.name.of(context)),
              trailing: Text(formatPkr(context, dishes[i].i.price), style: const TextStyle(fontWeight: FontWeight.w800, color: QzColors.brand600)),
              onTap: () => openRestaurant(context, dishes[i].r),
            ),
          ),
        ],
        SliverToBoxAdapter(
          child: SectionTitle(context.tr('search.restaurants'), subtitle: context.tr('search.count', {'n': '${results.length}'})),
        ),
        if (results.isEmpty)
          SliverToBoxAdapter(
            child: EmptyState(
              title: context.tr('search.noneTitle'),
              body: context.tr('search.noneBody'),
              action: context.tr('search.clear'),
              onAction: () => setState(() {
                _q.clear();
                _filters.clear();
                _cuisine = null;
              }),
            ),
          )
        else
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
            sliver: SliverList.separated(
              itemCount: results.length,
              separatorBuilder: (_, _) => const SizedBox(height: 16),
              itemBuilder: (_, i) => FadeSlideIn(key: ValueKey(results[i].id), offset: 12, child: RestaurantCard(r: results[i])),
            ),
          ),
      ]),
    );
  }
}
