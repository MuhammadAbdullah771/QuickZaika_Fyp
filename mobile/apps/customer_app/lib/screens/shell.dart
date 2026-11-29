import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'account.dart';
import 'auth.dart';
import 'cart.dart';
import 'home.dart';
import 'orders.dart';
import 'search.dart';
import 'tracking.dart';

/// Bottom-tab shell. A floating cart bar and a live-order bar sit above the tabs.
class HomeShell extends StatefulWidget {
  const HomeShell({super.key});
  static final tab = ValueNotifier<int>(0);
  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  @override
  void initState() {
    super.initState();
    HomeShell.tab.value = 0;
  }

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<int>(
      valueListenable: HomeShell.tab,
      builder: (context, tab, _) => ListenableBuilder(
        listenable: app,
        builder: (context, _) => Scaffold(
          body: IndexedStack(index: tab, children: const [HomeScreen(), SearchScreen(), OrdersScreen(), AccountScreen()]),
          bottomNavigationBar: Column(mainAxisSize: MainAxisSize.min, children: [
            if (tab != 2 && app.activeOrder != null) LiveOrderBar(order: app.activeOrder!),
            if (tab < 2 && app.cartCount > 0) const CartBar(),
            NavigationBar(
              selectedIndex: tab,
              onDestinationSelected: (i) => HomeShell.tab.value = i,
              backgroundColor: QzColors.surface0,
              indicatorColor: QzColors.brand50,
              surfaceTintColor: Colors.transparent,
              shadowColor: Colors.black26,
              elevation: 8,
              labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
              destinations: [
                NavigationDestination(icon: const Icon(Icons.home_outlined), selectedIcon: const Icon(Icons.home_rounded, color: QzColors.brand600), label: context.tr('nav.home')),
                NavigationDestination(icon: const Icon(Icons.search_rounded), selectedIcon: const Icon(Icons.manage_search_rounded, color: QzColors.brand600), label: context.tr('nav.search')),
                NavigationDestination(
                  icon: Badge(isLabelVisible: app.activeOrder != null, backgroundColor: QzColors.saffron500, child: const Icon(Icons.receipt_long_outlined)),
                  selectedIcon: const Icon(Icons.receipt_long_rounded, color: QzColors.brand600),
                  label: context.tr('nav.orders'),
                ),
                NavigationDestination(icon: const Icon(Icons.person_outline_rounded), selectedIcon: const Icon(Icons.person_rounded, color: QzColors.brand600), label: context.tr('nav.account')),
              ],
            ),
          ]),
        ),
      ),
    );
  }
}

/// "3 items · Rs 1,350 — View cart" bar, bouncing in when the cart fills.
class CartBar extends StatelessWidget {
  const CartBar({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        if (app.cartCount == 0) return const SizedBox.shrink();
        return TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: 1),
          duration: const Duration(milliseconds: 500),
          curve: Curves.easeOutBack,
          builder: (_, v, child) => Transform.translate(offset: Offset(0, 40 * (1 - v)), child: Opacity(opacity: v.clamp(0, 1), child: child)),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
            child: Pressable(
              onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const CartScreen())),
              child: Container(
                constraints: const BoxConstraints(minHeight: 58),
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                decoration: BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.circular(18), boxShadow: QzShadow.glow),
                child: Row(children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.2), borderRadius: BorderRadius.circular(10)),
                    child: AnimatedSwitcher(
                      duration: const Duration(milliseconds: 250),
                      transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
                      child: Text('${app.cartCount}', key: ValueKey(app.cartCount), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(context.tr('cart.view'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15.5)),
                      Text(app.cartRestaurant!.name.of(context), maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontSize: 12.5)),
                    ]),
                  ),
                  Text(formatPkr(context, app.subtotal), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 16)),
                  const SizedBox(width: 6),
                  const Icon(Icons.chevron_right_rounded, color: Colors.white),
                ]),
              ),
            ),
          ),
        );
      },
    );
  }
}

class LiveOrderBar extends StatelessWidget {
  const LiveOrderBar({super.key, required this.order});
  final Order order;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
      child: Pressable(
        onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => TrackingScreen(order: order))),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(gradient: QzColors.navyGradient, borderRadius: BorderRadius.circular(18), boxShadow: QzShadow.card),
          child: Row(children: [
            const Pulse(color: QzColors.saffron500, child: CircleAvatar(radius: 16, backgroundColor: QzColors.saffron500, child: Icon(Icons.delivery_dining_rounded, color: QzColors.navy900, size: 19))),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(order.status.label(context), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
                Text('${order.code} · ${order.restaurant.name.of(context)}', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white70, fontSize: 12.5)),
              ]),
            ),
            Text(context.tr('track.track'), style: const TextStyle(color: QzColors.saffron500, fontWeight: FontWeight.w800)),
          ]),
        ),
      ),
    );
  }
}

/// Shown in tabs that need an account when browsing as a guest.
class SignInPrompt extends StatelessWidget {
  const SignInPrompt({super.key, required this.body});
  final String body;
  @override
  Widget build(BuildContext context) => EmptyState(
        title: context.tr('auth.signInNeeded'),
        body: body,
        action: context.tr('auth.signIn'),
        onAction: () => Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const LoginScreen()), (_) => false),
      );
}
