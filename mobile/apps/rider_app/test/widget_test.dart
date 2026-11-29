import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:qz_core/qz_core.dart';
import 'package:rider_app/screens/shell.dart';
import 'package:rider_app/state.dart';

void main() {
  testWidgets('rider home shows the online switch', (tester) async {
    rider.signIn();
    await tester.pumpWidget(MaterialApp(
      theme: qzTheme(),
      supportedLocales: qzSupportedLocales,
      localizationsDelegates: qzLocalizationDelegates,
      home: const RiderShell(),
    ));
    await tester.pump(const Duration(milliseconds: 800));
    expect(find.text('Tap to go online'), findsOneWidget);
    expect(find.text("You're offline"), findsOneWidget);
  });

  test('delivery PIN allows 5 attempts, then locks', () {
    rider.active = MockApi.jobOffers.first;
    rider.pinAttemptsLeft = RiderState.maxPinAttempts;
    for (var i = 0; i < 5; i++) {
      expect(rider.tryPin('0000'), isFalse);
    }
    expect(rider.pinAttemptsLeft, 0);
    expect(rider.tryPin(MockApi.jobOffers.first.pin), isFalse, reason: 'locked after 5 wrong entries');
  });
}
