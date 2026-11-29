import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:qz_core/qz_core.dart';
import 'package:rider_app/screens/auth.dart';
import 'package:rider_app/screens/delivery.dart';
import 'package:rider_app/screens/earnings.dart';
import 'package:rider_app/screens/home.dart';
import 'package:rider_app/screens/profile.dart';
import 'package:rider_app/state.dart';

/// Renders every rider screen on a 360×780 phone in English and Urdu.
void main() {
  final job = MockApi.jobOffers.first;

  final screens = <String, (Widget Function(), void Function())>{
    'login': (() => const RiderLoginScreen(), () {}),
    'apply': (() => const ApplyScreen(), () {}),
    'pending': (() => const PendingScreen(), () {}),
    'home-offline': (() => const RiderHomeScreen(), () {
          rider.active = null;
          rider.offer = null;
          rider.online = false;
        }),
    'home-offer': (() => const RiderHomeScreen(), () {
          rider.active = null;
          rider.online = true;
          rider.offer = job;
          rider.offerLeft = 42;
        }),
    'home-active': (() => const RiderHomeScreen(), () {
          rider.offer = null;
          rider.active = job;
        }),
    for (final s in DeliveryStep.values)
      'delivery-${s.name}': (() => const DeliveryScreen(), () {
            rider.offer = null;
            rider.active = job;
            rider.step = s;
            rider.pinAttemptsLeft = RiderState.maxPinAttempts;
          }),
    'done': (() => DoneScreen(job: job), () {}),
    'earnings': (() => const EarningsScreen(), () {}),
    'history': (() => const HistoryScreen(), () {}),
    'profile': (() => const RiderProfileScreen(), () {}),
    'notifications': (() => const RiderNotificationsScreen(), () {}),
  };

  for (final locale in const [Locale('en'), Locale('ur')]) {
    for (final e in screens.entries) {
      testWidgets('${e.key} · ${locale.languageCode}', (tester) async {
        tester.view.physicalSize = const Size(1080, 2340);
        tester.view.devicePixelRatio = 3;
        addTearDown(tester.view.reset);
        rider.signedIn = true;
        e.value.$2();
        await tester.pumpWidget(MaterialApp(
          theme: qzTheme(),
          locale: locale,
          supportedLocales: qzSupportedLocales,
          localizationsDelegates: qzLocalizationDelegates,
          home: e.value.$1(),
        ));
        await tester.pump(const Duration(milliseconds: 900));
        // With --dart-define=detail=true the framework prints the full overflow report instead.
        if (!const bool.fromEnvironment('detail')) expect(tester.takeException(), isNull);
        await tester.pumpWidget(const SizedBox());
      });
    }
  }
}
