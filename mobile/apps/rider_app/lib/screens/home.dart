import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'delivery.dart';
import 'profile.dart';

/// Rider home: online switch, today's stats, a radar while searching, and the job offer card.
class RiderHomeScreen extends StatelessWidget {
  const RiderHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: rider,
      builder: (context, _) => Scaffold(
        backgroundColor: QzColors.surface50,
        body: Stack(children: [
          ListView(padding: EdgeInsets.zero, children: [
            _Header(),
            const SizedBox(height: 16),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Row(children: [
                _StatTile(icon: Icons.payments_rounded, color: QzColors.success600, value: formatPkr(context, rider.todayEarnings), label: context.tr('r.today')),
                const SizedBox(width: 10),
                _StatTile(icon: Icons.inventory_2_rounded, color: QzColors.brand600, value: '${rider.todayDeliveries}', label: context.tr('r.deliveries')),
                const SizedBox(width: 10),
                _StatTile(icon: Icons.account_balance_wallet_rounded, color: QzColors.saffron700, value: formatPkr(context, rider.cashInHand), label: context.tr('r.cashInHand')),
              ]),
            ),
            const SizedBox(height: 16),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: rider.active != null
                  ? _ActiveCard(job: rider.active!)
                  : AnimatedSwitcher(
                      duration: const Duration(milliseconds: 400),
                      child: rider.online ? const _Searching(key: ValueKey('on')) : const _Offline(key: ValueKey('off')),
                    ),
            ),
            if (rider.cashInHand > 5000)
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
                child: QzCard(
                  color: QzColors.warning50,
                  border: false,
                  child: Row(children: [
                    const Icon(Icons.warning_amber_rounded, color: QzColors.warning600),
                    const SizedBox(width: 10),
                    Expanded(child: Text(context.tr('r.cashLimit'), style: const TextStyle(color: QzColors.warning600, fontWeight: FontWeight.w700))),
                  ]),
                ),
              ),
            const SizedBox(height: 220),
          ]),
          if (rider.offer != null) Positioned(left: 0, right: 0, bottom: 0, child: _OfferCard(job: rider.offer!)),
        ]),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final on = rider.online;
    return AnimatedContainer(
      duration: const Duration(milliseconds: 500),
      decoration: BoxDecoration(
        gradient: on ? QzColors.brandGradient : QzColors.navyGradient,
        borderRadius: const BorderRadius.vertical(bottom: Radius.circular(30)),
      ),
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 12, 12, 22),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              CircleAvatar(radius: 22, backgroundColor: QzColors.saffron500, child: Text(rider.name.characters.first, style: const TextStyle(fontWeight: FontWeight.w900, color: QzColors.navy900, fontSize: 18))),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(context.tr('r.hi', {'name': rider.name.split(' ').first}), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 18)),
                  Row(children: [
                    const Icon(Icons.star_rounded, size: 15, color: QzColors.saffron500),
                    Flexible(
                      child: Text(' ${rider.rating} · ${rider.vehicle}', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white70, fontSize: 12.5)),
                    ),
                  ]),
                ]),
              ),
              IconButton(
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const RiderNotificationsScreen())),
                icon: const Badge(smallSize: 9, backgroundColor: QzColors.saffron500, child: Icon(Icons.notifications_none_rounded, color: Colors.white)),
              ),
            ]),
            const SizedBox(height: 20),
            // Big online / offline switch
            Padding(
              padding: const EdgeInsetsDirectional.only(end: 8),
              child: Pressable(
                onTap: rider.active != null
                    ? null
                    : () {
                        HapticFeedback.mediumImpact();
                        rider.setOnline(!on);
                      },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 400),
                  height: 64,
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(99), border: Border.all(color: Colors.white24)),
                  child: Stack(children: [
                    AnimatedAlign(
                      duration: const Duration(milliseconds: 450),
                      curve: Curves.easeOutBack,
                      alignment: on ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
                      child: Container(
                        width: 52,
                        height: 52,
                        decoration: BoxDecoration(color: on ? QzColors.success600 : Colors.white, shape: BoxShape.circle, boxShadow: QzShadow.card),
                        child: Icon(Icons.power_settings_new_rounded, color: on ? Colors.white : QzColors.navy900),
                      ),
                    ),
                    Center(
                      child: AnimatedSwitcher(
                        duration: const Duration(milliseconds: 300),
                        child: Text(
                          on ? context.tr('r.online') : context.tr('r.goOnline'),
                          key: ValueKey(on),
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 17),
                        ),
                      ),
                    ),
                  ]),
                ),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}

class _StatTile extends StatelessWidget {
  const _StatTile({required this.icon, required this.color, required this.value, required this.label});
  final IconData icon;
  final Color color;
  final String value;
  final String label;
  @override
  Widget build(BuildContext context) => Expanded(
        child: QzCard(
          padding: const EdgeInsets.all(12),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Icon(icon, color: color, size: 22),
            const SizedBox(height: 8),
            FittedBox(fit: BoxFit.scaleDown, child: Text(value, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16))),
            Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
          ]),
        ),
      );
}

class _Offline extends StatelessWidget {
  const _Offline({super.key});
  @override
  Widget build(BuildContext context) => QzCard(
        child: Column(children: [
          const Floating(child: QzLogo(asset: mascotAsset, height: 120)),
          const SizedBox(height: 12),
          Text(context.tr('r.offlineTitle'), style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text(context.tr('r.offlineBody'), textAlign: TextAlign.center, style: const TextStyle(color: QzColors.inkMuted, height: 1.4)),
        ]),
      );
}

/// Radar sweep shown while waiting for an offer.
class _Searching extends StatefulWidget {
  const _Searching({super.key});
  @override
  State<_Searching> createState() => _SearchingState();
}

class _SearchingState extends State<_Searching> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 2))..repeat();
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return QzCard(
      padding: EdgeInsets.zero,
      child: Stack(alignment: Alignment.center, children: [
        const MapPreview(showRider: false, progress: 0, height: 250),
        AnimatedBuilder(
          animation: _c,
          builder: (_, _) => Stack(alignment: Alignment.center, children: [
            for (var i = 0; i < 3; i++)
              Builder(builder: (_) {
                final t = (_c.value + i / 3) % 1;
                return Container(
                  width: 40 + 200 * t,
                  height: 40 + 200 * t,
                  decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: QzColors.brand600.withValues(alpha: 1 - t), width: 2)),
                );
              }),
            Transform.rotate(
              angle: _c.value * 2 * math.pi,
              child: Container(
                width: 200,
                height: 200,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: SweepGradient(colors: [QzColors.brand600.withValues(alpha: 0), QzColors.brand600.withValues(alpha: 0.25)], stops: const [0.75, 1]),
                ),
              ),
            ),
          ]),
        ),
        Container(
          width: 50,
          height: 50,
          decoration: BoxDecoration(gradient: QzColors.brandGradient, shape: BoxShape.circle, boxShadow: QzShadow.glow),
          child: const Icon(Icons.two_wheeler_rounded, color: Colors.white),
        ),
        Positioned(
          bottom: 14,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(99), boxShadow: QzShadow.card),
            child: Text(context.tr('r.searching'), style: const TextStyle(fontWeight: FontWeight.w800)),
          ),
        ),
      ]),
    );
  }
}

class _ActiveCard extends StatelessWidget {
  const _ActiveCard({required this.job});
  final DeliveryJob job;
  @override
  Widget build(BuildContext context) => QzCard(
        onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const DeliveryScreen())),
        color: QzColors.navy900,
        border: false,
        child: Row(children: [
          const Pulse(color: QzColors.saffron500, child: CircleAvatar(backgroundColor: QzColors.saffron500, child: Icon(Icons.delivery_dining_rounded, color: QzColors.navy900))),
          const SizedBox(width: 14),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.tr('r.step.${rider.step.name}'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 16)),
              Text('${job.orderCode} · ${job.restaurant.of(context)}', style: const TextStyle(color: Colors.white70, fontSize: 12.5)),
            ]),
          ),
          Text(context.tr('r.continue'), style: const TextStyle(color: QzColors.saffron500, fontWeight: FontWeight.w900)),
        ]),
      );
}

/// Job offer: route summary, payout, cash to collect and a 60-second countdown ring.
class _OfferCard extends StatelessWidget {
  const _OfferCard({required this.job});
  final DeliveryJob job;

  @override
  Widget build(BuildContext context) {
    final left = rider.offerLeft;
    final frac = left / RiderState.offerSeconds;
    final urgent = left <= 10;
    return TweenAnimationBuilder<double>(
      key: ValueKey(job.id),
      tween: Tween(begin: 1, end: 0),
      duration: const Duration(milliseconds: 500),
      curve: Curves.easeOutCubic,
      builder: (_, v, child) => Transform.translate(offset: Offset(0, 300 * v), child: child),
      child: Container(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
          boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.18), blurRadius: 30, offset: const Offset(0, -6))],
        ),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Tag(context.tr('r.newOffer'), color: QzColors.navy900, background: QzColors.saffron500, icon: Icons.bolt_rounded),
                const SizedBox(height: 8),
                Text(formatPkr(context, job.payout), style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w900, color: QzColors.success600)),
                Text(context.tr('r.offerMeta', {'km': (job.pickupKm + job.dropKm).toStringAsFixed(1), 'n': '${job.items}'}), style: const TextStyle(color: QzColors.inkMuted)),
              ]),
            ),
            SizedBox(
              width: 76,
              height: 76,
              child: Stack(fit: StackFit.expand, children: [
                CircularProgressIndicator(
                  value: frac,
                  strokeWidth: 7,
                  strokeCap: StrokeCap.round,
                  backgroundColor: QzColors.surface100,
                  color: urgent ? QzColors.danger600 : QzColors.brand600,
                ),
                Center(
                  child: Text('$left', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: urgent ? QzColors.danger600 : QzColors.ink)),
                ),
              ]),
            ),
          ]),
          const SizedBox(height: 14),
          _Leg(icon: Icons.storefront_rounded, color: QzColors.saffron500, title: job.restaurant.of(context), sub: '${job.pickupAddress.of(context)} · ${formatKm(context, job.pickupKm)}'),
          Padding(
            padding: const EdgeInsetsDirectional.only(start: 15),
            child: Container(width: 2, height: 14, color: QzColors.border),
          ),
          _Leg(icon: Icons.home_rounded, color: QzColors.navy900, title: job.customerName, sub: '${job.dropAddress.of(context)} · ${formatKm(context, job.dropKm)}'),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(color: QzColors.success50, borderRadius: BorderRadius.circular(12)),
            child: Row(children: [
              const Icon(Icons.payments_outlined, color: QzColors.success600, size: 20),
              const SizedBox(width: 8),
              Expanded(child: Text(context.tr('r.collectCash', {'amount': formatPkr(context, job.cashToCollect)}), style: const TextStyle(color: QzColors.success600, fontWeight: FontWeight.w800))),
            ]),
          ),
          const SizedBox(height: 14),
          Row(children: [
            SizedBox(
              width: 110,
              child: OutlinedButton(
                style: OutlinedButton.styleFrom(foregroundColor: QzColors.danger600),
                onPressed: rider.reject,
                child: Text(context.tr('r.reject')),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: GradientButton(
                label: context.tr('r.accept'),
                icon: Icons.check_rounded,
                height: 52,
                onPressed: () {
                  rider.accept();
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const DeliveryScreen()));
                },
              ),
            ),
          ]),
          SizedBox(height: MediaQuery.paddingOf(context).bottom),
        ]),
      ),
    );
  }
}

class _Leg extends StatelessWidget {
  const _Leg({required this.icon, required this.color, required this.title, required this.sub});
  final IconData icon;
  final Color color;
  final String title;
  final String sub;
  @override
  Widget build(BuildContext context) => Row(children: [
        CircleAvatar(radius: 16, backgroundColor: color, child: Icon(icon, size: 17, color: Colors.white)),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
            Text(sub, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
          ]),
        ),
      ]);
}
