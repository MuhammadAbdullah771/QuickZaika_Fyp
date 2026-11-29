import 'package:customer_app/main.dart';
import 'package:customer_app/screens/shell.dart';
import 'package:customer_app/state.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:qz_core/qz_core.dart';

Widget _wrap(Widget child, {Locale locale = const Locale('en')}) => MaterialApp(
      theme: qzTheme(),
      locale: locale,
      supportedLocales: qzSupportedLocales,
      localizationsDelegates: qzLocalizationDelegates,
      home: child,
    );

void main() {
  testWidgets('splash shows the tagline, then onboarding', (tester) async {
    await tester.pumpWidget(const CustomerApp());
    expect(find.text("Karachi's favourite flavours, delivered"), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 2300));
    await tester.pump(const Duration(milliseconds: 700));
    expect(find.text('Skip'), findsOneWidget);
  });

  testWidgets('home renders in English and Urdu (RTL)', (tester) async {
    app.signIn();
    await tester.pumpWidget(_wrap(const HomeShell()));
    await tester.pump(const Duration(milliseconds: 800));
    expect(find.text('What are you craving?'), findsOneWidget);

    await tester.pumpWidget(_wrap(const HomeShell(), locale: const Locale('ur')));
    await tester.pump(const Duration(milliseconds: 800));
    expect(find.text('آج کیا کھانے کا دل ہے؟'), findsOneWidget);
    expect(Directionality.of(tester.element(find.byType(NavigationBar))), TextDirection.rtl);
  });

  test('fee breakdown: subtotal + delivery − discount = total', () {
    const f = FeeBreakdown(subtotal: 1600, deliveryFee: 99, discount: 250);
    expect(f.total, 1449);
    expect(MockApi.coupons.first.discountFor(1600), 250); // 20% capped at 250
    expect(MockApi.coupons.first.discountFor(500), 0); // below minimum
  });
}
