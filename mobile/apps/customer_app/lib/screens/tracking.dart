import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'account.dart';
import 'review.dart';

/// Live order tracking: map, ETA, state timeline, delivery PIN, rider card and receipt.
class TrackingScreen extends StatelessWidget {
  const TrackingScreen({super.key, required this.order});
  final Order order;

  static const _riderProgress = {
    OrderStatus.placed: 0.0,
    OrderStatus.accepted: 0.0,
    OrderStatus.preparing: 0.0,
    OrderStatus.ready: 0.05,
    OrderStatus.pickedUp: 0.18,
    OrderStatus.onTheWay: 0.62,
    OrderStatus.delivered: 1.0,
  };

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        final s = order.status;
        final steps = CustomerState.flow;
        final at = steps.indexOf(s);
        final remaining = s == OrderStatus.delivered ? 0 : (order.restaurant.etaMin * (1 - (at < 0 ? 0 : at) / steps.length)).round();
        final ended = s == OrderStatus.cancelled || s == OrderStatus.failed;

        return Scaffold(
          appBar: AppBar(
            title: Text('${context.tr('orders.code')} ${order.code}'),
            actions: [
              IconButton(
                tooltip: context.tr('support.help'),
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => NewTicketScreen(orderCode: order.code))),
                icon: const Icon(Icons.support_agent_rounded),
              ),
            ],
          ),
          body: ListView(padding: const EdgeInsets.fromLTRB(20, 0, 20, 28), children: [
            Stack(children: [
              MapPreview(progress: _riderProgress[s] ?? 0, showRider: at >= steps.indexOf(OrderStatus.pickedUp), height: 230),
              PositionedDirectional(
                start: 12,
                top: 12,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14), boxShadow: QzShadow.card),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(ended ? s.label(context) : (s == OrderStatus.delivered ? context.tr('track.enjoy') : context.tr('track.arriving')),
                        style: const TextStyle(color: QzColors.inkMuted, fontSize: 12, fontWeight: FontWeight.w600)),
                    if (!ended && s != OrderStatus.delivered)
                      Text(context.tr('common.minutes', {'n': '$remaining'}), style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 20, color: QzColors.brand600)),
                  ]),
                ),
              ),
            ]),
            const SizedBox(height: 16),
            if (ended)
              QzCard(
                color: QzColors.danger50,
                border: false,
                child: Row(children: [
                  const Icon(Icons.cancel_rounded, color: QzColors.danger600),
                  const SizedBox(width: 10),
                  Expanded(child: Text(context.tr('track.cancelledBody'), style: const TextStyle(color: QzColors.danger600, fontWeight: FontWeight.w700))),
                ]),
              )
            else if (s == OrderStatus.delivered)
              QzCard(
                color: QzColors.success50,
                border: false,
                child: Column(children: [
                  Row(children: [
                    const Icon(Icons.celebration_rounded, color: QzColors.success600, size: 30),
                    const SizedBox(width: 12),
                    Expanded(child: Text(context.tr('track.deliveredBody'), style: const TextStyle(fontWeight: FontWeight.w700, height: 1.4))),
                  ]),
                  if (!order.reviewed) ...[
                    const SizedBox(height: 12),
                    GradientButton(
                      label: context.tr('review.rate'),
                      icon: Icons.star_rounded,
                      gradient: QzColors.saffronGradient,
                      foreground: QzColors.navy900,
                      height: 50,
                      onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => ReviewScreen(order: order))),
                    ),
                  ],
                ]),
              )
            else
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(gradient: QzColors.navyGradient, borderRadius: BorderRadius.circular(QzRadius.lg)),
                child: Row(children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(context.tr('track.pinTitle'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15)),
                      const SizedBox(height: 4),
                      Text(context.tr('track.pinBody'), style: const TextStyle(color: Colors.white70, fontSize: 12, height: 1.4)),
                    ]),
                  ),
                  const SizedBox(width: 10),
                  Transform.scale(scale: 0.78, child: PinDisplay(order.pin)),
                ]),
              ),
            if (order.riderName != null && !ended) ...[
              const SizedBox(height: 14),
              QzCard(
                child: Row(children: [
                  const CircleAvatar(radius: 24, backgroundColor: QzColors.brand50, child: Icon(Icons.sports_motorsports_rounded, color: QzColors.brand600)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(order.riderName!, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5)),
                      Text(context.tr('track.yourRider'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                    ]),
                  ),
                  IconButton.filledTonal(onPressed: () => showQzSnack(context, context.tr('track.calling'), icon: Icons.call_rounded), icon: const Icon(Icons.call_rounded)),
                  const SizedBox(width: 6),
                  IconButton.filledTonal(onPressed: () => showQzSnack(context, context.tr('track.chatSoon'), icon: Icons.chat_rounded), icon: const Icon(Icons.chat_bubble_outline_rounded)),
                ]),
              ),
            ],
            const SizedBox(height: 14),
            QzCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Expanded(child: Text(context.tr('track.status'), style: Theme.of(context).textTheme.titleMedium)),
                  if (s.isActive)
                    TextButton.icon(
                      onPressed: () => app.advance(order),
                      icon: const Icon(Icons.fast_forward_rounded, size: 18),
                      label: Text(context.tr('track.demoNext')),
                    ),
                ]),
                const SizedBox(height: 10),
                if (ended)
                  StatusTimeline(steps: const [OrderStatus.placed, OrderStatus.cancelled], current: OrderStatus.cancelled)
                else
                  StatusTimeline(steps: steps, current: s, times: app.statusTimes[order.code] ?? const {}),
              ]),
            ),
            const SizedBox(height: 14),
            QzCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  QzImage(order.restaurant.cover, width: 44, height: 44, radius: 12),
                  const SizedBox(width: 10),
                  Expanded(child: Text(order.restaurant.name.of(context), style: const TextStyle(fontWeight: FontWeight.w800))),
                ]),
                const SizedBox(height: 10),
                for (final l in order.lines)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 3),
                    child: Row(children: [
                      Text('${l.qty}×  ', style: const TextStyle(fontWeight: FontWeight.w800, color: QzColors.brand600)),
                      Expanded(child: Text(l.item.name.of(context))),
                      Text(formatPkr(context, l.total)),
                    ]),
                  ),
                const Padding(padding: EdgeInsets.symmetric(vertical: 8), child: Divider()),
                FeeBreakdownView(order.fees),
                const SizedBox(height: 8),
                Row(children: [
                  const Icon(Icons.payments_outlined, size: 18, color: QzColors.success600),
                  const SizedBox(width: 6),
                  Text(context.tr('checkout.cod'), style: const TextStyle(fontWeight: FontWeight.w700, color: QzColors.success600)),
                ]),
                const SizedBox(height: 6),
                Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Icon(Icons.location_on_outlined, size: 18, color: QzColors.inkMuted),
                  const SizedBox(width: 6),
                  Expanded(child: Text('${order.address.line}, ${order.address.area.of(context)}', style: const TextStyle(color: QzColors.inkMuted))),
                ]),
              ]),
            ),
            if (s == OrderStatus.placed) ...[
              const SizedBox(height: 14),
              OutlinedButton.icon(
                style: OutlinedButton.styleFrom(foregroundColor: QzColors.danger600, side: const BorderSide(color: QzColors.danger600)),
                onPressed: () async {
                  final ok = await showDialog<bool>(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      title: Text(context.tr('track.cancelTitle')),
                      content: Text(context.tr('track.cancelBody')),
                      actions: [
                        TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(context.tr('common.keep'))),
                        FilledButton(
                          style: FilledButton.styleFrom(backgroundColor: QzColors.danger600, minimumSize: const Size(0, 44)),
                          onPressed: () => Navigator.pop(ctx, true),
                          child: Text(context.tr('track.cancel')),
                        ),
                      ],
                    ),
                  );
                  if (ok == true) app.cancel(order);
                },
                icon: const Icon(Icons.close_rounded),
                label: Text(context.tr('track.cancel')),
              ),
            ],
          ]),
        );
      },
    );
  }
}
