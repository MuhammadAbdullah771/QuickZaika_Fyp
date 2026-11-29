import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'account.dart';
import 'tracking.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});
  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  final _note = TextEditingController();
  bool _placing = false;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  Future<void> _place() async {
    setState(() => _placing = true);
    await Future<void>.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;
    final order = app.placeOrder(note: _note.text);
    Navigator.of(context).pushAndRemoveUntil(
      PageRouteBuilder(
        transitionDuration: const Duration(milliseconds: 500),
        pageBuilder: (_, _, _) => OrderPlacedScreen(order: order),
        transitionsBuilder: (_, a, _, c) => FadeTransition(opacity: a, child: c),
      ),
      (r) => r.isFirst,
    );
  }

  Widget _section(String title, Widget child, {Widget? action}) => Padding(
        padding: const EdgeInsets.only(top: 18),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [Expanded(child: Text(title, style: Theme.of(context).textTheme.titleMedium)), ?action]),
          const SizedBox(height: 8),
          child,
        ]),
      );

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        if (app.cartRestaurant == null) return const Scaffold();
        return Scaffold(
          appBar: AppBar(title: Text(context.tr('checkout.title'))),
          body: ListView(padding: const EdgeInsets.fromLTRB(20, 0, 20, 24), children: [
            _section(
              context.tr('checkout.address'),
              Column(children: [
                for (final a in app.addresses)
                  ChoiceTile(
                    selected: app.address.id == a.id,
                    leading: Icon(a.icon == 'work' ? Icons.work_outline_rounded : Icons.home_outlined, color: QzColors.brand600),
                    title: a.label.of(context),
                    subtitle: '${a.line}, ${a.area.of(context)}',
                    onTap: () => app.selectAddress(a),
                  ),
              ]),
              action: TextButton.icon(
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AddAddressScreen())),
                icon: const Icon(Icons.add_rounded, size: 18),
                label: Text(context.tr('address.add')),
              ),
            ),
            _section(
              context.tr('checkout.time'),
              ChoiceTile(
                selected: true,
                leading: const Icon(Icons.bolt_rounded, color: QzColors.saffron500),
                title: context.tr('checkout.asap'),
                subtitle: context.tr('cart.eta', {'n': '${app.cartRestaurant!.etaMin}'}),
              ),
            ),
            _section(
              context.tr('checkout.payment'),
              Column(children: [
                ChoiceTile(
                  selected: true,
                  leading: const Icon(Icons.payments_rounded, color: QzColors.success600),
                  title: context.tr('checkout.cod'),
                  subtitle: context.tr('checkout.codSub'),
                ),
                Opacity(
                  opacity: 0.5,
                  child: ChoiceTile(
                    selected: false,
                    leading: const Icon(Icons.credit_card_rounded, color: QzColors.inkMuted),
                    title: context.tr('checkout.card'),
                    subtitle: context.tr('checkout.soon'),
                  ),
                ),
              ]),
            ),
            _section(
              context.tr('checkout.instructions'),
              TextField(controller: _note, maxLines: 2, decoration: InputDecoration(hintText: context.tr('checkout.instructionsHint'))),
            ),
            _section(
              context.tr('checkout.summary'),
              QzCard(
                child: Column(children: [
                  for (final l in app.cart)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Row(children: [
                        Text('${l.qty}×  ', style: const TextStyle(fontWeight: FontWeight.w800, color: QzColors.brand600)),
                        Expanded(child: Text(l.item.name.of(context))),
                        Text(formatPkr(context, l.total), style: const TextStyle(fontWeight: FontWeight.w700)),
                      ]),
                    ),
                  const Padding(padding: EdgeInsets.symmetric(vertical: 8), child: Divider()),
                  FeeBreakdownView(app.fees, couponCode: app.coupon?.code),
                ]),
              ),
            ),
            const SizedBox(height: 12),
            Row(children: [
              const Icon(Icons.lock_outline_rounded, size: 16, color: QzColors.inkMuted),
              const SizedBox(width: 6),
              Expanded(child: Text(context.tr('checkout.pinNote'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5))),
            ]),
          ]),
          bottomNavigationBar: SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
              child: _placing
                  ? Container(
                      height: 56,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.circular(16)),
                      child: const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.6)),
                    )
                  : GradientButton(label: context.tr('checkout.place'), icon: Icons.check_circle_rounded, trailing: formatPkr(context, app.fees.total), onPressed: _place),
            ),
          ),
        );
      },
    );
  }
}

/// Celebration screen after placing an order: animated check, order code and PIN.
class OrderPlacedScreen extends StatefulWidget {
  const OrderPlacedScreen({super.key, required this.order});
  final Order order;
  @override
  State<OrderPlacedScreen> createState() => _OrderPlacedScreenState();
}

class _OrderPlacedScreenState extends State<OrderPlacedScreen> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100))..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final pop = CurvedAnimation(parent: _c, curve: const Interval(0, 0.6, curve: Curves.elasticOut));
    return Scaffold(
      backgroundColor: QzColors.surface0,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(children: [
            const Spacer(),
            ScaleTransition(
              scale: pop,
              child: Container(
                width: 120,
                height: 120,
                decoration: BoxDecoration(shape: BoxShape.circle, gradient: QzColors.brandGradient, boxShadow: QzShadow.glow),
                child: const Icon(Icons.check_rounded, color: Colors.white, size: 68),
              ),
            ),
            const SizedBox(height: 26),
            FadeSlideIn(delay: const Duration(milliseconds: 300), child: Text(context.tr('placed.title'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium)),
            const SizedBox(height: 8),
            FadeSlideIn(
              delay: const Duration(milliseconds: 400),
              child: Text(context.tr('placed.body', {'name': widget.order.restaurant.name.of(context)}),
                  textAlign: TextAlign.center, style: const TextStyle(color: QzColors.inkMuted, height: 1.45)),
            ),
            const SizedBox(height: 24),
            FadeSlideIn(
              delay: const Duration(milliseconds: 520),
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(gradient: QzColors.navyGradient, borderRadius: BorderRadius.circular(QzRadius.lg)),
                child: Column(children: [
                  Text(context.tr('track.pinTitle'), style: const TextStyle(color: Colors.white70, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 12),
                  PinDisplay(widget.order.pin),
                  const SizedBox(height: 12),
                  Text(context.tr('track.pinBody'), textAlign: TextAlign.center, style: const TextStyle(color: Colors.white70, fontSize: 12.5, height: 1.4)),
                ]),
              ),
            ),
            const SizedBox(height: 14),
            Text('${context.tr('orders.code')} ${widget.order.code} · ${formatPkr(context, widget.order.fees.total)} ${context.tr('checkout.codShort')}',
                style: const TextStyle(color: QzColors.inkMuted, fontWeight: FontWeight.w600)),
            const Spacer(),
            GradientButton(
              label: context.tr('track.track'),
              icon: Icons.delivery_dining_rounded,
              onPressed: () => Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => TrackingScreen(order: widget.order))),
            ),
            const SizedBox(height: 8),
            TextButton(onPressed: () => Navigator.pop(context), child: Text(context.tr('placed.home'))),
          ]),
        ),
      ),
    );
  }
}
