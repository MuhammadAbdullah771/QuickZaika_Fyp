import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'cart.dart';
import 'review.dart';
import 'shell.dart';
import 'tracking.dart';

class OrdersScreen extends StatelessWidget {
  const OrdersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        if (!app.signedIn) {
          return Scaffold(appBar: AppBar(title: Text(context.tr('orders.title'))), body: SignInPrompt(body: context.tr('auth.ordersNeeds')));
        }
        final active = app.orders.where((o) => o.status.isActive).toList();
        final past = app.orders.where((o) => !o.status.isActive).toList();
        return DefaultTabController(
          length: 2,
          child: Scaffold(
            appBar: AppBar(
              title: Text(context.tr('orders.title')),
              bottom: TabBar(
                indicatorSize: TabBarIndicatorSize.label,
                labelStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                tabs: [
                  Tab(text: '${context.tr('orders.active')} (${active.length})'),
                  Tab(text: context.tr('orders.past')),
                ],
              ),
            ),
            body: TabBarView(children: [
              active.isEmpty
                  ? EmptyState(
                      title: context.tr('orders.noneActive'),
                      body: context.tr('orders.noneActiveBody'),
                      action: context.tr('cart.browse'),
                      onAction: () => HomeShell.tab.value = 0,
                    )
                  : _List(orders: active),
              _List(orders: past),
            ]),
          ),
        );
      },
    );
  }
}

class _List extends StatelessWidget {
  const _List({required this.orders});
  final List<Order> orders;

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: orders.length,
      separatorBuilder: (_, _) => const SizedBox(height: 14),
      itemBuilder: (_, i) => FadeSlideIn(delay: Duration(milliseconds: 50 * i), child: _OrderCard(order: orders[i])),
    );
  }
}

class _OrderCard extends StatelessWidget {
  const _OrderCard({required this.order});
  final Order order;

  @override
  Widget build(BuildContext context) {
    final s = order.status;
    final (Color fg, Color bg) = switch (s) {
      OrderStatus.delivered => (QzColors.success600, QzColors.success50),
      OrderStatus.cancelled || OrderStatus.failed => (QzColors.danger600, QzColors.danger50),
      _ => (QzColors.brand600, QzColors.brand50),
    };
    return QzCard(
      onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => TrackingScreen(order: order))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          QzImage(order.restaurant.cover, width: 54, height: 54, radius: 14),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(order.restaurant.name.of(context), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5)),
              Text('${order.code} · ${formatDate(context, order.placedAt)}', style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
            ]),
          ),
          Tag(s.label(context), color: fg, background: bg),
        ]),
        const SizedBox(height: 10),
        Text(order.lines.map((l) => '${l.qty}× ${l.item.name.of(context)}').join(', '), maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted)),
        const SizedBox(height: 10),
        Row(children: [
          Text(formatPkr(context, order.fees.total), style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16)),
          const Spacer(),
          if (s == OrderStatus.delivered && !order.reviewed)
            TextButton.icon(
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => ReviewScreen(order: order))),
              icon: const Icon(Icons.star_outline_rounded, size: 18),
              label: Text(context.tr('review.rate')),
            ),
          if (!s.isActive)
            FilledButton.tonalIcon(
              style: FilledButton.styleFrom(minimumSize: const Size(0, 40)),
              onPressed: () {
                app.reorder(order);
                Navigator.push(context, MaterialPageRoute(builder: (_) => const CartScreen()));
              },
              icon: const Icon(Icons.replay_rounded, size: 18),
              label: Text(context.tr('orders.reorder')),
            )
          else
            FilledButton.icon(
              style: FilledButton.styleFrom(minimumSize: const Size(0, 40)),
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => TrackingScreen(order: order))),
              icon: const Icon(Icons.delivery_dining_rounded, size: 18),
              label: Text(context.tr('track.track')),
            ),
        ]),
      ]),
    );
  }
}
