import 'dart:async';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:qz_core/qz_core.dart';

/// In-memory app state for the design-phase prototype. In the backend phase this
/// becomes Riverpod providers backed by the REST API; the screens read the same fields.
class CustomerState extends ChangeNotifier {
  CustomerState._();
  static final instance = CustomerState._();

  // ── Session ──
  bool seenOnboarding = false;
  bool signedIn = false;
  String name = 'Ali Raza';
  String phone = '0300 1234567';
  String email = 'ali.raza@example.com';

  void signIn({String? displayName}) {
    signedIn = true;
    if (displayName != null && displayName.trim().isNotEmpty) name = displayName.trim();
    notifyListeners();
  }

  void signOut() {
    signedIn = false;
    cart.clear();
    coupon = null;
    notifyListeners();
  }

  // ── Address ──
  List<Address> addresses = List.of(MockApi.addresses);
  late Address address = addresses.first;
  void selectAddress(Address a) {
    address = a;
    notifyListeners();
  }

  void addAddress(Address a) {
    addresses = [...addresses, a];
    address = a;
    notifyListeners();
  }

  // ── Favourites ──
  final favorites = <String>{'r3'};
  void toggleFavorite(String id) {
    favorites.contains(id) ? favorites.remove(id) : favorites.add(id);
    notifyListeners();
  }

  // ── Cart (one restaurant at a time, as in the SRS) ──
  final cart = <CartLine>[];
  Coupon? coupon;
  Restaurant? get cartRestaurant => cart.isEmpty ? null : cart.first.restaurant;
  int get cartCount => cart.fold(0, (s, l) => s + l.qty);
  int get subtotal => cart.fold(0, (s, l) => s + l.total);
  int qtyOf(String itemId) => cart.where((l) => l.item.id == itemId).fold(0, (s, l) => s + l.qty);

  FeeBreakdown get fees => FeeBreakdown(
        subtotal: subtotal,
        deliveryFee: cartRestaurant?.deliveryFee ?? 0,
        discount: coupon?.discountFor(subtotal) ?? 0,
      );

  /// Returns false when the cart holds another restaurant's items (the UI then asks to replace).
  bool canAddFrom(Restaurant r) => cart.isEmpty || cart.first.restaurant.id == r.id;

  void add(CartLine line, {bool replace = false}) {
    if (replace) {
      cart.clear();
      coupon = null;
    }
    final same = cart.where((l) => l.key == line.key);
    if (same.isNotEmpty) {
      same.first.qty += line.qty;
    } else {
      cart.add(line);
    }
    notifyListeners();
  }

  void setQty(CartLine line, int qty) {
    if (qty <= 0) {
      cart.remove(line);
      if (cart.isEmpty) coupon = null;
    } else {
      line.qty = qty;
    }
    notifyListeners();
  }

  /// Quick +/− from the menu list for items without options.
  void bumpSimple(MenuItem item, Restaurant r, int delta) {
    final l = cart.where((l) => l.item.id == item.id).firstOrNull;
    if (l == null) {
      if (delta > 0) add(CartLine(item: item, restaurant: r));
    } else {
      setQty(l, l.qty + delta);
    }
  }

  String? applyCoupon(String code) {
    final c = MockApi.coupons.where((c) => c.code == code.trim().toUpperCase()).firstOrNull;
    if (c == null) return 'coupon.invalid';
    if (subtotal < c.minOrder) return 'coupon.min';
    coupon = c;
    notifyListeners();
    return null;
  }

  void removeCoupon() {
    coupon = null;
    notifyListeners();
  }

  // ── Orders ──
  final orders = <Order>[...MockApi.pastOrders()];
  final statusTimes = <String, Map<OrderStatus, DateTime>>{};
  Order? get activeOrder => orders.where((o) => o.status.isActive).firstOrNull;
  Timer? _ticker;

  static const flow = [
    OrderStatus.placed,
    OrderStatus.accepted,
    OrderStatus.preparing,
    OrderStatus.ready,
    OrderStatus.pickedUp,
    OrderStatus.onTheWay,
    OrderStatus.delivered,
  ];

  Order placeOrder({String note = ''}) {
    final r = cartRestaurant!;
    final rnd = Random();
    final order = Order(
      code: 'QZ-${48200 + rnd.nextInt(700)}',
      restaurant: r,
      lines: List.of(cart),
      fees: fees,
      address: address,
      placedAt: DateTime.now(),
      pin: List.generate(4, (_) => rnd.nextInt(10)).join(),
    );
    orders.insert(0, order);
    statusTimes[order.code] = {OrderStatus.placed: DateTime.now()};
    cart.clear();
    coupon = null;
    notifyListeners();
    _simulate(order);
    return order;
  }

  /// Walks the order through the state machine so the tracking screen can be demoed.
  void _simulate(Order o) {
    _ticker?.cancel();
    _ticker = Timer.periodic(const Duration(seconds: 7), (t) {
      final i = flow.indexOf(o.status);
      if (o.status == OrderStatus.cancelled || i < 0 || i >= flow.length - 1) {
        t.cancel();
        return;
      }
      o.status = flow[i + 1];
      if (o.status == OrderStatus.pickedUp) {
        o.riderName = 'Bilal Ahmed';
        o.riderPhone = '0312 7654321';
      }
      statusTimes[o.code]![o.status] = DateTime.now();
      notifyListeners();
    });
  }

  /// Skip ahead one step (demo control on the tracking screen).
  void advance(Order o) {
    final i = flow.indexOf(o.status);
    if (i < 0 || i >= flow.length - 1) return;
    o.status = flow[i + 1];
    if (o.status == OrderStatus.pickedUp) {
      o.riderName = 'Bilal Ahmed';
      o.riderPhone = '0312 7654321';
    }
    statusTimes.putIfAbsent(o.code, () => {})[o.status] = DateTime.now();
    notifyListeners();
  }

  /// Customers may cancel only before the restaurant accepts (SRS cancellation rule).
  void cancel(Order o) {
    if (o.status != OrderStatus.placed) return;
    o.status = OrderStatus.cancelled;
    _ticker?.cancel();
    notifyListeners();
  }

  void markReviewed(Order o) {
    o.reviewed = true;
    notifyListeners();
  }

  void reorder(Order o) {
    cart
      ..clear()
      ..addAll(o.lines.map((l) => CartLine(item: l.item, restaurant: l.restaurant, qty: l.qty, choices: l.choices)));
    coupon = null;
    notifyListeners();
  }

  // ── Support ──
  final tickets = List.of(MockApi.tickets);
  void addTicket(String subject) {
    tickets.insert(0, Ticket('QZT-${1100 + tickets.length}', LocalText(subject, subject), 'open', 0));
    notifyListeners();
  }
}

final app = CustomerState.instance;
