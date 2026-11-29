import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'earnings.dart';
import 'home.dart';
import 'profile.dart';

class RiderShell extends StatefulWidget {
  const RiderShell({super.key});
  @override
  State<RiderShell> createState() => _RiderShellState();
}

class _RiderShellState extends State<RiderShell> {
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: rider,
      builder: (context, _) => Scaffold(
        body: IndexedStack(index: _tab, children: const [RiderHomeScreen(), EarningsScreen(), HistoryScreen(), RiderProfileScreen()]),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _tab,
          onDestinationSelected: (i) => setState(() => _tab = i),
          backgroundColor: QzColors.surface0,
          indicatorColor: QzColors.brand50,
          surfaceTintColor: Colors.transparent,
          elevation: 8,
          destinations: [
            NavigationDestination(
              icon: Badge(isLabelVisible: rider.online, backgroundColor: QzColors.success600, child: const Icon(Icons.two_wheeler_outlined)),
              selectedIcon: const Icon(Icons.two_wheeler_rounded, color: QzColors.brand600),
              label: context.tr('r.nav.ride'),
            ),
            NavigationDestination(icon: const Icon(Icons.account_balance_wallet_outlined), selectedIcon: const Icon(Icons.account_balance_wallet_rounded, color: QzColors.brand600), label: context.tr('r.nav.earnings')),
            NavigationDestination(icon: const Icon(Icons.history_rounded), selectedIcon: const Icon(Icons.history_toggle_off_rounded, color: QzColors.brand600), label: context.tr('r.nav.history')),
            NavigationDestination(icon: const Icon(Icons.person_outline_rounded), selectedIcon: const Icon(Icons.person_rounded, color: QzColors.brand600), label: context.tr('nav.account')),
          ],
        ),
      ),
    );
  }
}
