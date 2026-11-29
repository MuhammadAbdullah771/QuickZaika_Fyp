import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'checkout.dart';
import 'home.dart';
import 'shell.dart';

class CartScreen extends StatefulWidget {
  const CartScreen({super.key});
  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final _code = TextEditingController();
  String? _err;

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        final r = app.cartRestaurant;
        if (r == null) {
          return Scaffold(
            appBar: AppBar(title: Text(context.tr('cart.title'))),
            body: EmptyState(
              title: context.tr('cart.emptyTitle'),
              body: context.tr('cart.emptyBody'),
              action: context.tr('cart.browse'),
              onAction: () {
                HomeShell.tab.value = 0;
                Navigator.popUntil(context, (r) => r.isFirst);
              },
            ),
          );
        }
        final short = r.minOrder - app.subtotal;
        return Scaffold(
          appBar: AppBar(title: Text(context.tr('cart.title'))),
          body: ListView(padding: const EdgeInsets.fromLTRB(20, 4, 20, 24), children: [
            Pressable(
              onTap: () => openRestaurant(context, r),
              child: Row(children: [
                QzImage(r.cover, width: 52, height: 52, radius: 14),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(r.name.of(context), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                    Text(context.tr('cart.eta', {'n': '${r.etaMin}'}), style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
                  ]),
                ),
                TextButton(onPressed: () => openRestaurant(context, r), child: Text(context.tr('cart.addItems'))),
              ]),
            ),
            const SizedBox(height: 14),
            QzCard(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              child: Column(children: [
                for (var i = 0; i < app.cart.length; i++) ...[
                  if (i > 0) const Divider(),
                  _Line(line: app.cart[i]),
                ],
              ]),
            ),
            if (short > 0) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(color: QzColors.warning50, borderRadius: BorderRadius.circular(QzRadius.md)),
                child: Row(children: [
                  const Icon(Icons.info_outline_rounded, color: QzColors.warning600),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(context.tr('cart.minShort', {'amount': formatPkr(context, short)}), style: const TextStyle(color: QzColors.warning600, fontWeight: FontWeight.w700)),
                  ),
                ]),
              ),
            ],
            const SizedBox(height: 18),
            Text(context.tr('coupon.title'), style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            if (app.coupon != null)
              QzCard(
                color: QzColors.success50,
                border: false,
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                child: Row(children: [
                  const Icon(Icons.verified_rounded, color: QzColors.success600),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(app.coupon!.code, style: const TextStyle(fontWeight: FontWeight.w900, color: QzColors.success600)),
                      Text(context.tr('coupon.saved', {'amount': formatPkr(context, app.fees.discount)}), style: const TextStyle(fontSize: 13)),
                    ]),
                  ),
                  TextButton(onPressed: app.removeCoupon, child: Text(context.tr('coupon.remove'))),
                ]),
              )
            else ...[
              Row(children: [
                Expanded(
                  child: TextField(
                    controller: _code,
                    textCapitalization: TextCapitalization.characters,
                    decoration: InputDecoration(hintText: 'ZAIKA20', prefixIcon: const Icon(Icons.local_offer_outlined), errorText: _err == null ? null : context.tr(_err!)),
                  ),
                ),
                const SizedBox(width: 10),
                SizedBox(
                  width: 100,
                  child: FilledButton(onPressed: () => setState(() => _err = app.applyCoupon(_code.text)), child: Text(context.tr('coupon.apply'))),
                ),
              ]),
              const SizedBox(height: 8),
              Wrap(spacing: 8, children: [
                for (final c in MockApi.coupons)
                  ActionChip(
                    label: Text(c.code, style: const TextStyle(fontWeight: FontWeight.w800)),
                    avatar: const Icon(Icons.confirmation_number_outlined, size: 18),
                    onPressed: () => setState(() {
                      _code.text = c.code;
                      _err = app.applyCoupon(c.code);
                    }),
                    tooltip: c.desc.of(context),
                  ),
              ]),
            ],
            const SizedBox(height: 18),
            Text(context.tr('fees.title'), style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            QzCard(child: FeeBreakdownView(app.fees, couponCode: app.coupon?.code)),
          ]),
          bottomNavigationBar: SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
              child: GradientButton(
                label: context.tr('cart.checkout'),
                trailing: formatPkr(context, app.fees.total),
                onPressed: short > 0
                    ? null
                    : () => Navigator.push(context, MaterialPageRoute(builder: (_) => app.signedIn ? const CheckoutScreen() : const _NeedAccount())),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _NeedAccount extends StatelessWidget {
  const _NeedAccount();
  @override
  Widget build(BuildContext context) =>
      Scaffold(appBar: AppBar(), body: SignInPrompt(body: context.tr('auth.checkoutNeeds')));
}

class _Line extends StatelessWidget {
  const _Line({required this.line});
  final CartLine line;

  @override
  Widget build(BuildContext context) {
    final extras = [for (final c in line.choices) c.name.of(context), if (line.note.isNotEmpty) '“${line.note}”'].join(' · ');
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(children: [
        QzImage(line.item.image, width: 58, height: 58, radius: 12),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(line.item.name.of(context), style: const TextStyle(fontWeight: FontWeight.w800)),
            if (extras.isNotEmpty) Text(extras, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
            const SizedBox(height: 4),
            Text(formatPkr(context, line.total), style: const TextStyle(fontWeight: FontWeight.w900, color: QzColors.brand600)),
          ]),
        ),
        QtyStepper(qty: line.qty, compact: true, onChanged: (q) => app.setQty(line, q)),
      ]),
    );
  }
}
