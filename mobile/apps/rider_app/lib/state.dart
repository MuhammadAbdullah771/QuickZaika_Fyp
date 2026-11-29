import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:qz_core/qz_core.dart';

enum RiderStatus { none, pending, approved }

/// Steps of an active delivery, in order.
enum DeliveryStep { toRestaurant, atRestaurant, toCustomer, atCustomer }

/// In-memory rider state for the design-phase prototype.
class RiderState extends ChangeNotifier {
  RiderState._();
  static final instance = RiderState._();

  static const offerSeconds = 60;
  static const maxPinAttempts = 5;

  // ── Account ──
  bool signedIn = false;
  RiderStatus status = RiderStatus.approved;
  String name = 'Bilal Ahmed';
  String phone = '0312 7654321';
  String vehicle = 'Honda CD 70 · KHI-4471';
  double rating = 4.8;

  void signIn() {
    signedIn = true;
    notifyListeners();
  }

  void signOut() {
    signedIn = false;
    online = false;
    _clearOffer();
    notifyListeners();
  }

  void submitApplication(String fullName) {
    if (fullName.trim().isNotEmpty) name = fullName.trim();
    status = RiderStatus.pending;
    signedIn = true;
    notifyListeners();
  }

  void approve() {
    status = RiderStatus.approved;
    notifyListeners();
  }

  // ── Availability & offers ──
  bool online = false;
  DeliveryJob? offer;
  int offerLeft = offerSeconds;
  Timer? _offerTimer;
  Timer? _searchTimer;
  int _nextOffer = 0;

  void setOnline(bool v) {
    online = v;
    if (v && active == null) {
      _scheduleOffer();
    } else {
      _clearOffer();
    }
    notifyListeners();
  }

  void _scheduleOffer() {
    _searchTimer?.cancel();
    _searchTimer = Timer(const Duration(seconds: 4), () {
      if (!online || active != null) return;
      offer = MockApi.jobOffers[_nextOffer++ % MockApi.jobOffers.length];
      offerLeft = offerSeconds;
      _offerTimer?.cancel();
      _offerTimer = Timer.periodic(const Duration(seconds: 1), (t) {
        offerLeft--;
        if (offerLeft <= 0) {
          // SRS: an unanswered offer expires after 60 s and goes to the next rider.
          missed++;
          _clearOffer();
          if (online) _scheduleOffer();
        }
        notifyListeners();
      });
      notifyListeners();
    });
  }

  void _clearOffer() {
    _offerTimer?.cancel();
    _searchTimer?.cancel();
    offer = null;
  }

  int missed = 0;

  void reject() {
    _clearOffer();
    if (online) _scheduleOffer();
    notifyListeners();
  }

  // ── Active delivery ──
  DeliveryJob? active;
  DeliveryStep step = DeliveryStep.toRestaurant;
  int pinAttemptsLeft = maxPinAttempts;

  void accept() {
    active = offer;
    step = DeliveryStep.toRestaurant;
    pinAttemptsLeft = maxPinAttempts;
    _clearOffer();
    notifyListeners();
  }

  void nextStep() {
    if (step.index < DeliveryStep.values.length - 1) step = DeliveryStep.values[step.index + 1];
    notifyListeners();
  }

  /// Returns true when the PIN matches. Each wrong entry uses one of the 5 attempts.
  bool tryPin(String pin) {
    if (active == null || pinAttemptsLeft == 0) return false;
    if (pin == active!.pin) return true;
    pinAttemptsLeft--;
    notifyListeners();
    return false;
  }

  // ── Money ──
  int todayEarnings = 560;
  int todayDeliveries = 3;
  int cashInHand = 3680;
  int walletBalance = 2140;
  final history = List.of(MockApi.riderHistory);
  final payouts = List.of(MockApi.payouts);
  EarningEntry? lastCompleted;

  void complete() {
    final j = active!;
    todayEarnings += j.payout;
    todayDeliveries++;
    cashInHand += j.cashToCollect;
    walletBalance += j.payout;
    lastCompleted = EarningEntry(j.orderCode, j.restaurant, j.payout, j.cashToCollect, 0, DateTime.now().hour);
    history.insert(0, lastCompleted!);
    active = null;
    if (online) _scheduleOffer();
    notifyListeners();
  }

  void fail(String reason) {
    final j = active!;
    history.insert(0, EarningEntry(j.orderCode, j.restaurant, 0, 0, 0, DateTime.now().hour, failed: true));
    active = null;
    if (online) _scheduleOffer();
    notifyListeners();
  }

  void depositCash() {
    cashInHand = 0;
    notifyListeners();
  }

  void requestPayout(int amount, String method) {
    walletBalance -= amount;
    payouts.insert(0, Payout('PO-${3400 + payouts.length}', amount, 'requested', 0, method));
    notifyListeners();
  }
}

final rider = RiderState.instance;
