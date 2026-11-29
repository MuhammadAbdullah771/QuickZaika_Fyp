import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';

class EarningsScreen extends StatelessWidget {
  const EarningsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: rider,
      builder: (context, _) {
        final week = MockApi.weekEarnings.fold<int>(0, (s, v) => s + v);
        return Scaffold(
          appBar: AppBar(title: Text(context.tr('r.nav.earnings'))),
          body: ListView(padding: const EdgeInsets.fromLTRB(20, 0, 20, 24), children: [
            FadeSlideIn(
              child: Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.circular(QzRadius.lg), boxShadow: QzShadow.glow),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(context.tr('r.wallet'), style: const TextStyle(color: Colors.white70, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 4),
                  Text(formatPkr(context, rider.walletBalance), style: const TextStyle(color: Colors.white, fontSize: 34, fontWeight: FontWeight.w900)),
                  const SizedBox(height: 14),
                  Row(children: [
                    Expanded(
                      child: FilledButton.icon(
                        style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: QzColors.brand700, minimumSize: const Size(0, 46)),
                        onPressed: rider.walletBalance < 500 ? null : () => _payoutSheet(context),
                        icon: const Icon(Icons.north_east_rounded),
                        label: Text(context.tr('r.requestPayout')),
                      ),
                    ),
                  ]),
                  const SizedBox(height: 6),
                  Text(context.tr('r.payoutMin'), style: const TextStyle(color: Colors.white70, fontSize: 12)),
                ]),
              ),
            ),
            const SizedBox(height: 14),
            FadeSlideIn(
              delay: const Duration(milliseconds: 60),
              child: QzCard(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(color: QzColors.saffron50, borderRadius: BorderRadius.circular(12)),
                      child: const Icon(Icons.account_balance_wallet_rounded, color: QzColors.saffron700),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(context.tr('r.cashInHand'), style: const TextStyle(fontWeight: FontWeight.w800)),
                        Text(context.tr('r.cashInHandSub'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                      ]),
                    ),
                    Text(formatPkr(context, rider.cashInHand), style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
                  ]),
                  const SizedBox(height: 12),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(9),
                    child: LinearProgressIndicator(
                      value: (rider.cashInHand / 10000).clamp(0, 1),
                      minHeight: 8,
                      backgroundColor: QzColors.surface100,
                      color: rider.cashInHand > 5000 ? QzColors.warning600 : QzColors.success600,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(context.tr('r.cashLimitNote'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    onPressed: rider.cashInHand == 0
                        ? null
                        : () {
                            rider.depositCash();
                            showQzSnack(context, context.tr('r.deposited'));
                          },
                    icon: const Icon(Icons.store_mall_directory_outlined),
                    label: Text(context.tr('r.deposit')),
                  ),
                ]),
              ),
            ),
            const SizedBox(height: 14),
            FadeSlideIn(
              delay: const Duration(milliseconds: 120),
              child: QzCard(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Expanded(child: Text(context.tr('r.thisWeek'), style: Theme.of(context).textTheme.titleMedium)),
                    Text(formatPkr(context, week), style: const TextStyle(fontWeight: FontWeight.w900, color: QzColors.brand600)),
                  ]),
                  const SizedBox(height: 16),
                  const _WeekChart(values: MockApi.weekEarnings),
                ]),
              ),
            ),
            SectionTitle(context.tr('r.payouts')),
            for (final p in rider.payouts)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: QzCard(
                  padding: const EdgeInsets.all(14),
                  child: Row(children: [
                    const Icon(Icons.account_balance_rounded, color: QzColors.brand600),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(formatPkr(context, p.amount), style: const TextStyle(fontWeight: FontWeight.w900)),
                        Text('${p.id} · ${p.method} · ${timeAgo(context, p.daysAgo * 1440 + 5)}', style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
                      ]),
                    ),
                    switch (p.status) {
                      'paid' => Tag(context.tr('r.po.paid'), color: QzColors.success600, background: QzColors.success50),
                      'approved' => Tag(context.tr('r.po.approved'), color: QzColors.brand600, background: QzColors.brand50),
                      'rejected' => Tag(context.tr('r.po.rejected'), color: QzColors.danger600, background: QzColors.danger50),
                      _ => Tag(context.tr('r.po.requested'), color: QzColors.warning600, background: QzColors.warning50),
                    },
                  ]),
                ),
              ),
          ]),
        );
      },
    );
  }

  void _payoutSheet(BuildContext context) {
    var method = 'JazzCash •• 4471';
    var amount = rider.walletBalance.toDouble();
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, set) => SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.tr('r.requestPayout'), style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 12),
              Center(child: Text(formatPkr(context, amount), style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w900, color: QzColors.brand600))),
              Slider(
                value: amount,
                min: 500,
                max: rider.walletBalance.toDouble(),
                divisions: ((rider.walletBalance - 500) ~/ 50).clamp(1, 1000),
                onChanged: (v) => set(() => amount = v),
              ),
              const SizedBox(height: 6),
              for (final m in ['JazzCash •• 4471', 'Easypaisa •• 9902', 'Meezan Bank •• 0193'])
                ChoiceTile(
                  selected: method == m,
                  leading: Icon(m.startsWith('Meezan') ? Icons.account_balance_rounded : Icons.phone_android_rounded, color: QzColors.brand600),
                  title: m,
                  onTap: () => set(() => method = m),
                ),
              const SizedBox(height: 8),
              GradientButton(
                label: context.tr('r.submitRequest'),
                onPressed: () {
                  rider.requestPayout(amount.round(), method);
                  Navigator.pop(ctx);
                  showQzSnack(context, context.tr('r.payoutSent'));
                },
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Animated bar chart of the week's earnings (Mon → Sun).
class _WeekChart extends StatelessWidget {
  const _WeekChart({required this.values});
  final List<int> values;

  @override
  Widget build(BuildContext context) {
    final max = values.reduce((a, b) => a > b ? a : b);
    final days = context.isUrdu ? ['پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ', 'اتوار'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    final today = DateTime.now().weekday - 1;
    return SizedBox(
      height: 150,
      child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
        for (var i = 0; i < values.length; i++)
          Expanded(
            child: Column(mainAxisAlignment: MainAxisAlignment.end, children: [
              Text('${(values[i] / 1000).toStringAsFixed(1)}k', style: const TextStyle(fontSize: 10.5, color: QzColors.inkMuted, fontWeight: FontWeight.w700)),
              const SizedBox(height: 4),
              TweenAnimationBuilder<double>(
                tween: Tween(begin: 0, end: values[i] / max),
                duration: Duration(milliseconds: 600 + i * 80),
                curve: Curves.easeOutCubic,
                builder: (_, v, _) => Container(
                  height: 100 * v,
                  margin: const EdgeInsets.symmetric(horizontal: 5),
                  decoration: BoxDecoration(
                    gradient: i == today ? QzColors.saffronGradient : QzColors.brandGradient,
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
              ),
              const SizedBox(height: 6),
              Text(days[i], maxLines: 1, overflow: TextOverflow.clip, style: TextStyle(fontSize: 11, fontWeight: i == today ? FontWeight.w900 : FontWeight.w600)),
            ]),
          ),
      ]),
    );
  }
}

class HistoryScreen extends StatelessWidget {
  const HistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: rider,
      builder: (context, _) {
        final groups = <int, List<EarningEntry>>{};
        for (final e in rider.history) {
          groups.putIfAbsent(e.daysAgo, () => []).add(e);
        }
        return Scaffold(
          appBar: AppBar(title: Text(context.tr('r.nav.history'))),
          body: ListView(padding: const EdgeInsets.fromLTRB(20, 0, 20, 24), children: [
            for (final g in groups.entries) ...[
              Padding(
                padding: const EdgeInsets.only(top: 12, bottom: 8),
                child: Row(children: [
                  Expanded(
                    child: Text(
                      g.key == 0 ? context.tr('r.todayLabel') : (g.key == 1 ? context.tr('r.yesterday') : context.tr('common.dAgo', {'n': '${g.key}'})),
                      style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15),
                    ),
                  ),
                  Text(formatPkr(context, g.value.fold<int>(0, (s, e) => s + e.payout)), style: const TextStyle(fontWeight: FontWeight.w800, color: QzColors.success600)),
                ]),
              ),
              for (final e in g.value)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: QzCard(
                    padding: const EdgeInsets.all(14),
                    child: Row(children: [
                      CircleAvatar(
                        backgroundColor: e.failed ? QzColors.danger50 : QzColors.success50,
                        child: Icon(e.failed ? Icons.close_rounded : Icons.check_rounded, color: e.failed ? QzColors.danger600 : QzColors.success600),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(e.restaurant.of(context), style: const TextStyle(fontWeight: FontWeight.w800)),
                          Text('${e.orderCode} · ${e.hour}:00 · ${e.failed ? context.tr('r.failedShort') : context.tr('r.cashShort', {'amount': formatPkr(context, e.cash)})}',
                              style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                        ]),
                      ),
                      Text(e.failed ? '—' : '+ ${formatPkr(context, e.payout)}', style: TextStyle(fontWeight: FontWeight.w900, color: e.failed ? QzColors.inkMuted : QzColors.success600)),
                    ]),
                  ),
                ),
            ],
          ]),
        );
      },
    );
  }
}
