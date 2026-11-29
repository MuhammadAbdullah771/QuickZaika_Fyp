import 'dart:async';

import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'account.dart';
import 'restaurant.dart';
import 'search.dart';
import 'shell.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final rs = MockApi.restaurants;
    final picks = rs.where((r) => r.dealPercent > 0 || r.featured).toList();
    final dishes = [
      for (final r in rs.where((r) => r.isOpen))
        for (final i in r.allItems.where((i) => i.popular).take(1)) (r: r, i: i),
    ];

    return CustomScrollView(slivers: [
      const SliverToBoxAdapter(child: _Header()),
      const SliverToBoxAdapter(child: _BannerCarousel()),
      SliverToBoxAdapter(child: SectionTitle(context.tr('home.cuisines'))),
      SliverToBoxAdapter(
        child: SizedBox(
          height: 104,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            scrollDirection: Axis.horizontal,
            itemCount: MockApi.cuisines.length,
            separatorBuilder: (_, _) => const SizedBox(width: 14),
            itemBuilder: (_, i) {
              final c = MockApi.cuisines[i];
              return FadeSlideIn(
                delay: Duration(milliseconds: 40 * i),
                offset: 12,
                child: Pressable(
                  onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => SearchScreen(cuisine: c.id, standalone: true))),
                  child: Column(children: [
                    Container(
                      width: 72,
                      height: 72,
                      padding: const EdgeInsets.all(3),
                      decoration: BoxDecoration(shape: BoxShape.circle, gradient: QzColors.saffronGradient, boxShadow: QzShadow.card),
                      child: ClipOval(child: QzImage(c.image)),
                    ),
                    const SizedBox(height: 6),
                    Text(c.name.of(context), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                  ]),
                ),
              );
            },
          ),
        ),
      ),
      SliverToBoxAdapter(child: SectionTitle(context.tr('home.topPicks'), subtitle: context.tr('home.topPicksSub'))),
      SliverToBoxAdapter(
        child: SizedBox(
          height: 250,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            scrollDirection: Axis.horizontal,
            itemCount: picks.length,
            separatorBuilder: (_, _) => const SizedBox(width: 14),
            itemBuilder: (_, i) => SizedBox(width: 290, child: RestaurantCard(r: picks[i])),
          ),
        ),
      ),
      SliverToBoxAdapter(child: SectionTitle(context.tr('home.dishes'))),
      SliverToBoxAdapter(
        child: SizedBox(
          height: 196,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            scrollDirection: Axis.horizontal,
            itemCount: dishes.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (_, i) => _DishCard(r: dishes[i].r, item: dishes[i].i),
          ),
        ),
      ),
      SliverToBoxAdapter(child: SectionTitle(context.tr('home.all'), subtitle: context.tr('home.allSub', {'n': '${rs.length}'}))),
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
        sliver: SliverList.separated(
          itemCount: rs.length,
          separatorBuilder: (_, _) => const SizedBox(height: 16),
          itemBuilder: (_, i) => FadeSlideIn(delay: Duration(milliseconds: 50 * (i % 4)), child: RestaurantCard(r: rs[i])),
        ),
      ),
    ]);
  }
}

class _Header extends StatelessWidget {
  const _Header();

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) => Container(
        decoration: const BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.vertical(bottom: Radius.circular(30))),
        child: SafeArea(
          bottom: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 10, 12, 20),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(
                  child: Pressable(
                    onTap: () => showAddressPicker(context),
                    child: Row(children: [
                      const Icon(Icons.location_on_rounded, color: QzColors.saffron500, size: 22),
                      const SizedBox(width: 6),
                      Flexible(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(context.tr('home.deliverTo'), style: const TextStyle(color: Colors.white70, fontSize: 12)),
                          Row(children: [
                            Flexible(
                              child: Text('${app.address.label.of(context)} · ${app.address.area.of(context)}',
                                  maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15)),
                            ),
                            const Icon(Icons.keyboard_arrow_down_rounded, color: Colors.white),
                          ]),
                        ]),
                      ),
                    ]),
                  ),
                ),
                IconButton(
                  onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen())),
                  icon: const Badge(smallSize: 9, backgroundColor: QzColors.saffron500, child: Icon(Icons.notifications_none_rounded, color: Colors.white)),
                ),
              ]),
              const SizedBox(height: 16),
              FadeSlideIn(
                child: Text(
                  app.signedIn ? context.tr('home.hello', {'name': app.name.split(' ').first}) : context.tr('home.helloGuest'),
                  style: const TextStyle(color: Colors.white70, fontSize: 15, fontWeight: FontWeight.w600),
                ),
              ),
              const SizedBox(height: 2),
              FadeSlideIn(
                delay: const Duration(milliseconds: 80),
                child: Text(context.tr('home.craving'), style: const TextStyle(color: Colors.white, fontSize: 26, fontWeight: FontWeight.w900, letterSpacing: -0.4)),
              ),
              const SizedBox(height: 16),
              Padding(
                padding: const EdgeInsetsDirectional.only(end: 8),
                child: Pressable(
                  onTap: () => HomeShell.tab.value = 1,
                  child: Container(
                    height: 52,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), boxShadow: QzShadow.card),
                    child: Row(children: [
                      const Icon(Icons.search_rounded, color: QzColors.brand600),
                      const SizedBox(width: 10),
                      Expanded(child: Text(context.tr('search.hint'), style: const TextStyle(color: QzColors.inkMuted))),
                      Container(
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(color: QzColors.brand50, borderRadius: BorderRadius.circular(10)),
                        child: const Icon(Icons.tune_rounded, size: 18, color: QzColors.brand600),
                      ),
                    ]),
                  ),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

class _BannerCarousel extends StatefulWidget {
  const _BannerCarousel();
  @override
  State<_BannerCarousel> createState() => _BannerCarouselState();
}

class _BannerCarouselState extends State<_BannerCarousel> {
  final _pc = PageController(viewportFraction: 0.9);
  int _i = 0;
  Timer? _t;

  @override
  void initState() {
    super.initState();
    _t = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!_pc.hasClients) return;
      _pc.animateToPage((_i + 1) % MockApi.banners.length, duration: const Duration(milliseconds: 600), curve: Curves.easeOutCubic);
    });
  }

  @override
  void dispose() {
    _t?.cancel();
    _pc.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(children: [
      const SizedBox(height: 18),
      SizedBox(
        height: 164,
        child: PageView.builder(
          controller: _pc,
          itemCount: MockApi.banners.length,
          onPageChanged: (i) => setState(() => _i = i),
          itemBuilder: (_, i) {
            final b = MockApi.banners[i];
            return AnimatedScale(
              scale: i == _i ? 1 : 0.94,
              duration: const Duration(milliseconds: 350),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 5),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(QzRadius.lg),
                  child: Stack(fit: StackFit.expand, children: [
                    QzImage(b.image),
                    const DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(colors: [Color(0xE60B1B4D), Color(0x000B1B4D)], begin: AlignmentDirectional.centerStart, end: AlignmentDirectional.centerEnd),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
                        Tag(context.tr('home.offer'), color: QzColors.navy900, background: QzColors.saffron500),
                        const SizedBox(height: 6),
                        Flexible(
                          child: SizedBox(
                            width: 200,
                            child: Text(b.title.of(context),
                                maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, fontSize: 21, height: 1.15, fontWeight: FontWeight.w900)),
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(b.sub.of(context), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white70, fontSize: 12.5)),
                      ]),
                    ),
                  ]),
                ),
              ),
            );
          },
        ),
      ),
      const SizedBox(height: 10),
      Row(mainAxisAlignment: MainAxisAlignment.center, children: [
        for (var i = 0; i < MockApi.banners.length; i++)
          AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            margin: const EdgeInsets.symmetric(horizontal: 3),
            width: i == _i ? 22 : 7,
            height: 7,
            decoration: BoxDecoration(color: i == _i ? QzColors.brand600 : QzColors.border, borderRadius: BorderRadius.circular(9)),
          ),
      ]),
    ]);
  }
}

class _DishCard extends StatelessWidget {
  const _DishCard({required this.r, required this.item});
  final Restaurant r;
  final MenuItem item;

  @override
  Widget build(BuildContext context) {
    return Pressable(
      onTap: () => openRestaurant(context, r),
      child: Container(
        width: 150,
        decoration: BoxDecoration(color: QzColors.surface0, borderRadius: BorderRadius.circular(QzRadius.lg), border: Border.all(color: QzColors.border), boxShadow: QzShadow.card),
        padding: const EdgeInsets.all(8),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Hero(tag: 'dish-${item.id}', child: QzImage(item.image, radius: 14, height: 104, width: double.infinity)),
          const SizedBox(height: 8),
          Text(item.name.of(context), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800)),
          Text(r.name.of(context), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
          const Spacer(),
          Text(formatPkr(context, item.price), style: const TextStyle(color: QzColors.brand600, fontWeight: FontWeight.w900)),
        ]),
      ),
    );
  }
}

void openRestaurant(BuildContext context, Restaurant r) => Navigator.push(context, MaterialPageRoute(builder: (_) => RestaurantScreen(r: r)));

/// Restaurant card: cover, deal badges, favourite heart, ETA chip, rating and fees.
class RestaurantCard extends StatelessWidget {
  const RestaurantCard({super.key, required this.r});
  final Restaurant r;

  @override
  Widget build(BuildContext context) {
    final cuisines = r.cuisineIds.map((id) => MockApi.cuisines.firstWhere((c) => c.id == id).name.of(context)).join(' · ');
    return Pressable(
      onTap: () => openRestaurant(context, r),
      child: Container(
        decoration: BoxDecoration(color: QzColors.surface0, borderRadius: BorderRadius.circular(QzRadius.lg), border: Border.all(color: QzColors.border), boxShadow: QzShadow.card),
        padding: const EdgeInsets.all(8),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
          AspectRatio(
            aspectRatio: 16 / 8,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(14),
              child: Stack(fit: StackFit.expand, children: [
                Hero(
                  tag: 'cover-${r.id}',
                  child: ColorFiltered(
                    colorFilter: r.isOpen ? const ColorFilter.mode(Colors.transparent, BlendMode.dst) : const ColorFilter.mode(Colors.grey, BlendMode.saturation),
                    child: QzImage(r.cover),
                  ),
                ),
                PositionedDirectional(
                  start: 10,
                  top: 10,
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    if (r.dealPercent > 0) Tag(context.tr('rest.upToOff', {'n': '${r.dealPercent}'}), color: Colors.white, background: QzColors.danger600, icon: Icons.local_offer_rounded),
                    if (r.freeDelivery) ...[const SizedBox(height: 4), Tag(context.tr('rest.freeDelivery'), color: Colors.white, background: QzColors.brand600)],
                    if (r.homeChef) ...[const SizedBox(height: 4), Tag(context.tr('rest.homeChef'), color: QzColors.navy900, background: Colors.white)],
                  ]),
                ),
                PositionedDirectional(end: 8, top: 8, child: _FavButton(id: r.id)),
                if (!r.isOpen)
                  Container(
                    color: QzColors.navy900.withValues(alpha: 0.5),
                    alignment: Alignment.center,
                    child: Tag(r.tagline.of(context), color: QzColors.ink, background: Colors.white),
                  )
                else
                  PositionedDirectional(
                    start: 10,
                    bottom: 10,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                      decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.92), borderRadius: BorderRadius.circular(99)),
                      child: Row(mainAxisSize: MainAxisSize.min, children: [
                        const Icon(Icons.schedule_rounded, size: 14, color: QzColors.brand600),
                        const SizedBox(width: 4),
                        Text(formatMinutes(context, r.etaMin), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                      ]),
                    ),
                  ),
              ]),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(6, 10, 6, 4),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(child: Text(r.name.of(context), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
                RatingPill(r.rating, count: r.ratingCount),
              ]),
              const SizedBox(height: 3),
              Text('${r.priceLevel} · $cuisines', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
              const SizedBox(height: 3),
              Row(children: [
                const Icon(Icons.two_wheeler_rounded, size: 16, color: QzColors.inkMuted),
                const SizedBox(width: 4),
                Text(r.freeDelivery ? context.tr('common.free') : formatPkr(context, r.deliveryFee),
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: r.freeDelivery ? QzColors.success600 : QzColors.inkMuted)),
                Flexible(
                  child: Text('  ·  ${formatKm(context, r.distanceKm)}  ·  ${context.tr('rest.min', {'amount': formatPkr(context, r.minOrder)})}',
                      maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
                ),
              ]),
            ]),
          ),
        ]),
      ),
    );
  }
}

class _FavButton extends StatelessWidget {
  const _FavButton({required this.id});
  final String id;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        final on = app.favorites.contains(id);
        return Pressable(
          onTap: () => app.toggleFavorite(id),
          haptic: true,
          child: Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.92), shape: BoxShape.circle),
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 300),
              transitionBuilder: (c, a) => ScaleTransition(scale: CurvedAnimation(parent: a, curve: Curves.elasticOut), child: c),
              child: Icon(on ? Icons.favorite_rounded : Icons.favorite_border_rounded, key: ValueKey(on), size: 20, color: on ? QzColors.danger600 : QzColors.ink),
            ),
          ),
        );
      },
    );
  }
}
