import 'package:flutter/widgets.dart';

import 'l10n.dart';

/// Text stored in both languages, like the API's `name_en` / `name_ur` pairs.
class LocalText {
  const LocalText(this.en, this.ur);
  final String en;
  final String ur;
  String of(BuildContext context) => context.isUrdu ? ur : en;
}

class Cuisine {
  const Cuisine(this.id, this.name, this.image);
  final String id;
  final LocalText name;
  final String image;
}

class OptionChoice {
  const OptionChoice(this.name, [this.extra = 0]);
  final LocalText name;
  final int extra;
}

class OptionGroup {
  const OptionGroup(this.name, this.choices, {this.required = true, this.multi = false});
  final LocalText name;
  final List<OptionChoice> choices;
  final bool required;
  final bool multi;
}

class MenuItem {
  const MenuItem({
    required this.id,
    required this.name,
    required this.desc,
    required this.price,
    required this.image,
    this.popular = false,
    this.spicy = false,
    this.options = const [],
  });
  final String id;
  final LocalText name;
  final LocalText desc;
  final int price;
  final String image;
  final bool popular;
  final bool spicy;
  final List<OptionGroup> options;
}

class MenuCategory {
  const MenuCategory(this.name, this.items);
  final LocalText name;
  final List<MenuItem> items;
}

class Restaurant {
  const Restaurant({
    required this.id,
    required this.name,
    required this.tagline,
    required this.cuisineIds,
    required this.cover,
    required this.rating,
    required this.ratingCount,
    required this.etaMin,
    required this.deliveryFee,
    required this.minOrder,
    required this.distanceKm,
    required this.area,
    required this.priceLevel,
    required this.menu,
    this.dealPercent = 0,
    this.isOpen = true,
    this.featured = false,
    this.homeChef = false,
  });
  final String id;
  final LocalText name;
  final LocalText tagline;
  final List<String> cuisineIds;
  final String cover;
  final double rating;
  final int ratingCount;
  final int etaMin;
  final int deliveryFee;
  final int minOrder;
  final double distanceKm;
  final LocalText area;
  final String priceLevel;
  final List<MenuCategory> menu;
  final int dealPercent;
  final bool isOpen;
  final bool featured;
  final bool homeChef;

  bool get freeDelivery => deliveryFee == 0;
  Iterable<MenuItem> get allItems => menu.expand((c) => c.items);
}

class CartLine {
  CartLine({required this.item, required this.restaurant, this.qty = 1, this.choices = const [], this.note = ''});
  final MenuItem item;
  final Restaurant restaurant;
  int qty;
  final List<OptionChoice> choices;
  final String note;

  int get unitPrice => item.price + choices.fold<int>(0, (s, c) => s + c.extra);
  int get total => unitPrice * qty;
  String get key => '${item.id}|${choices.map((c) => c.name.en).join(',')}|$note';
}

class Address {
  const Address(this.id, this.label, this.line, this.area, {this.icon = 'home'});
  final String id;
  final LocalText label;
  final String line;
  final LocalText area;
  final String icon;
}

class Coupon {
  const Coupon(this.code, this.desc, {required this.percent, required this.maxOff, required this.minOrder});
  final String code;
  final LocalText desc;
  final int percent;
  final int maxOff;
  final int minOrder;

  int discountFor(int subtotal) => subtotal < minOrder ? 0 : (subtotal * percent / 100).round().clamp(0, maxOff);
}

/// Order states as defined in the SDD state machine.
enum OrderStatus { placed, accepted, preparing, ready, pickedUp, onTheWay, delivered, cancelled, failed }

extension OrderStatusX on OrderStatus {
  bool get isActive => index < OrderStatus.delivered.index;
  String label(BuildContext c) => c.tr('status.$name');
}

/// Subtotal − discount + delivery fee = total (cash on delivery only).
class FeeBreakdown {
  const FeeBreakdown({required this.subtotal, required this.deliveryFee, this.discount = 0});
  final int subtotal;
  final int deliveryFee;
  final int discount;
  int get total => subtotal + deliveryFee - discount;
}

class Order {
  Order({
    required this.code,
    required this.restaurant,
    required this.lines,
    required this.fees,
    required this.address,
    required this.placedAt,
    required this.pin,
    this.status = OrderStatus.placed,
    this.riderName,
    this.riderPhone,
    this.reviewed = false,
  });
  final String code;
  final Restaurant restaurant;
  final List<CartLine> lines;
  final FeeBreakdown fees;
  final Address address;
  final DateTime placedAt;
  final String pin;
  OrderStatus status;
  String? riderName;
  String? riderPhone;
  bool reviewed;

  int get itemCount => lines.fold(0, (s, l) => s + l.qty);
}

class AppNotice {
  const AppNotice(this.title, this.body, this.minutesAgo, {this.kind = 'order', this.unread = false});
  final LocalText title;
  final LocalText body;
  final int minutesAgo;
  final String kind;
  final bool unread;
}

class Ticket {
  const Ticket(this.code, this.subject, this.status, this.daysAgo);
  final String code;
  final LocalText subject;
  final String status; // open | in_progress | resolved
  final int daysAgo;
}

// ─────────────────────────── Rider side ───────────────────────────

class DeliveryJob {
  const DeliveryJob({
    required this.id,
    required this.orderCode,
    required this.restaurant,
    required this.pickupAddress,
    required this.customerName,
    required this.dropAddress,
    required this.pickupKm,
    required this.dropKm,
    required this.payout,
    required this.cashToCollect,
    required this.items,
    required this.pin,
  });
  final String id;
  final String orderCode;
  final LocalText restaurant;
  final LocalText pickupAddress;
  final String customerName;
  final LocalText dropAddress;
  final double pickupKm;
  final double dropKm;
  final int payout;
  final int cashToCollect;
  final int items;
  final String pin;
}

class EarningEntry {
  const EarningEntry(this.orderCode, this.restaurant, this.payout, this.cash, this.daysAgo, this.hour, {this.failed = false});
  final String orderCode;
  final LocalText restaurant;
  final int payout;
  final int cash;
  final int daysAgo;
  final int hour;
  final bool failed;
}

class Payout {
  const Payout(this.id, this.amount, this.status, this.daysAgo, this.method);
  final String id;
  final int amount;
  final String status; // requested | approved | paid | rejected
  final int daysAgo;
  final String method;
}
