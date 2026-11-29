import 'package:customer_app/screens/account.dart';
import 'package:customer_app/screens/auth.dart';
import 'package:customer_app/screens/cart.dart';
import 'package:customer_app/screens/checkout.dart';
import 'package:customer_app/screens/orders.dart';
import 'package:customer_app/screens/restaurant.dart';
import 'package:customer_app/screens/review.dart';
import 'package:customer_app/screens/search.dart';
import 'package:customer_app/screens/shell.dart';
import 'package:customer_app/screens/splash.dart';
import 'package:customer_app/screens/tracking.dart';
import 'package:customer_app/state.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:qz_core/qz_core.dart';

/// Renders every screen on a 360×780 phone in English and Urdu and fails on any
/// layout overflow or exception, so RTL and longer Urdu strings stay in check.
void main() {
  final r = MockApi.restaurants.first;
  final order = Order(
    code: 'QZ-48213',
    restaurant: r,
    lines: [CartLine(item: r.allItems.first, restaurant: r, qty: 2)],
    fees: const FeeBreakdown(subtotal: 900, deliveryFee: 0, discount: 180),
    address: MockApi.addresses.first,
    placedAt: DateTime(2026, 11, 29, 13, 5),
    pin: '4821',
    status: OrderStatus.onTheWay,
    riderName: 'Bilal Ahmed',
  );

  final screens = <String, Widget Function()>{
    'onboarding': () => const OnboardingScreen(),
    'login': () => const LoginScreen(),
    'register': () => const RegisterScreen(),
    'verify': () => const VerifyScreen(),
    'shell': () => const HomeShell(),
    'search': () => const SearchScreen(standalone: true),
    'restaurant': () => RestaurantScreen(r: r),
    'cart': () => const CartScreen(),
    'checkout': () => const CheckoutScreen(),
    'placed': () => OrderPlacedScreen(order: order),
    'tracking': () => TrackingScreen(order: order),
    'orders': () => const OrdersScreen(),
    'review': () => ReviewScreen(order: order),
    'account': () => const AccountScreen(),
    'addresses': () => const AddressesScreen(),
    'addAddress': () => const AddAddressScreen(),
    'notifications': () => const NotificationsScreen(),
    'support': () => const SupportScreen(),
    'newTicket': () => const NewTicketScreen(orderCode: 'QZ-48213'),
  };

  setUp(() {
    app.signIn();
    if (app.cart.isEmpty) app.add(CartLine(item: r.allItems.first, restaurant: r, qty: 2));
  });

  for (final locale in const [Locale('en'), Locale('ur')]) {
    for (final e in screens.entries) {
      testWidgets('${e.key} · ${locale.languageCode}', (tester) async {
        tester.view.physicalSize = const Size(1080, 2340);
        tester.view.devicePixelRatio = 3;
        addTearDown(tester.view.reset);
        await tester.pumpWidget(MaterialApp(
          theme: qzTheme(),
          locale: locale,
          supportedLocales: qzSupportedLocales,
          localizationsDelegates: qzLocalizationDelegates,
          home: e.value(),
        ));
        await tester.pump(const Duration(milliseconds: 900));
        // With --dart-define=detail=true the framework prints the full overflow report instead.
        if (!const bool.fromEnvironment('detail')) expect(tester.takeException(), isNull);
        await tester.pumpWidget(const SizedBox());
      });
    }
  }
}
