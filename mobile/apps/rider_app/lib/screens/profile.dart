import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'auth.dart';

class RiderProfileScreen extends StatelessWidget {
  const RiderProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: rider,
      builder: (context, _) => Scaffold(
        body: ListView(padding: EdgeInsets.zero, children: [
          Container(
            decoration: const BoxDecoration(gradient: QzColors.navyGradient, borderRadius: BorderRadius.vertical(bottom: Radius.circular(30))),
            child: SafeArea(
              bottom: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 18, 20, 24),
                child: Column(children: [
                  CircleAvatar(radius: 40, backgroundColor: QzColors.saffron500, child: Text(rider.name.characters.first, style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w900, color: QzColors.navy900))),
                  const SizedBox(height: 10),
                  Text(rider.name, style: const TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w900)),
                  Text(rider.phone, style: const TextStyle(color: Colors.white70)),
                  const SizedBox(height: 10),
                  Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Tag(context.tr('r.verified'), color: Colors.white, background: QzColors.success600, icon: Icons.verified_rounded),
                    const SizedBox(width: 8),
                    Tag('★ ${rider.rating}', color: QzColors.navy900, background: QzColors.saffron500),
                  ]),
                ]),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
            child: QzCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(context.tr('r.vehicle'), style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                Row(children: [
                  const Icon(Icons.two_wheeler_rounded, color: QzColors.brand600),
                  const SizedBox(width: 10),
                  Expanded(child: Text(rider.vehicle, style: const TextStyle(fontWeight: FontWeight.w700))),
                ]),
              ]),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
            child: QzCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(context.tr('r.documents'), style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 6),
                for (final d in ['cnicFront', 'license', 'registration'])
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 6),
                    child: Row(children: [
                      const Icon(Icons.description_outlined, color: QzColors.inkMuted, size: 20),
                      const SizedBox(width: 10),
                      Expanded(child: Text(context.tr('r.doc.$d'))),
                      Tag(context.tr('r.approvedDoc'), color: QzColors.success600, background: QzColors.success50),
                    ]),
                  ),
              ]),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
            child: QzCard(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Column(children: [
                ListTile(
                  leading: const Icon(Icons.notifications_none_rounded, color: QzColors.brand600),
                  title: Text(context.tr('account.notifications'), style: const TextStyle(fontWeight: FontWeight.w700)),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const RiderNotificationsScreen())),
                ),
                const Divider(indent: 56),
                ListTile(
                  leading: const Icon(Icons.translate_rounded, color: QzColors.brand600),
                  title: Text(context.tr('account.language'), style: const TextStyle(fontWeight: FontWeight.w700)),
                  trailing: Text(context.isUrdu ? 'اردو' : 'English', style: const TextStyle(color: QzColors.inkMuted, fontWeight: FontWeight.w600)),
                  onTap: LocaleController.instance.toggle,
                ),
                const Divider(indent: 56),
                ListTile(
                  leading: const Icon(Icons.support_agent_rounded, color: QzColors.brand600),
                  title: Text(context.tr('support.title'), style: const TextStyle(fontWeight: FontWeight.w700)),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => showQzSnack(context, context.tr('r.supportCall'), icon: Icons.support_agent_rounded),
                ),
                const Divider(indent: 56),
                ListTile(
                  leading: const Icon(Icons.rate_review_outlined, color: QzColors.brand600),
                  title: Text(context.tr('fb.button'), style: const TextStyle(fontWeight: FontWeight.w700)),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => showFeedbackSheet(context, role: FeedbackRole.rider, source: 'QZ Rider app · Profile'),
                ),
                const Divider(indent: 56),
                ListTile(
                  leading: const Icon(Icons.logout_rounded, color: QzColors.danger600),
                  title: Text(context.tr('account.logout'), style: const TextStyle(fontWeight: FontWeight.w700, color: QzColors.danger600)),
                  onTap: () {
                    rider.signOut();
                    Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const RiderLoginScreen()), (_) => false);
                  },
                ),
              ]),
            ),
          ),
          const DemoNote(),
          const SizedBox(height: 24),
        ]),
      ),
    );
  }
}

class RiderNotificationsScreen extends StatelessWidget {
  const RiderNotificationsScreen({super.key});

  static const _items = [
    AppNotice(LocalText('Payout PO-3352 approved', 'ادائیگی PO-3352 منظور'), LocalText('Rs 3,650 will reach JazzCash within 24 hours.', '3,650 روپے 24 گھنٹوں میں جاز کیش میں آ جائیں گے۔'), 90, kind: 'payout', unread: true),
    AppNotice(LocalText('Peak hours bonus', 'رش کے اوقات کا بونس'), LocalText('Earn Rs 40 extra per delivery, 7–10 PM today.', 'آج شام 7 سے 10 بجے ہر ڈیلیوری پر 40 روپے اضافی۔'), 240, kind: 'promo', unread: true),
    AppNotice(LocalText('Deposit cash in hand', 'نقد رقم جمع کروائیں'), LocalText('Please deposit cash above Rs 5,000 at a hub.', '5,000 روپے سے زائد نقد رقم ہب پر جمع کروائیں۔'), 1440, kind: 'cash'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(context.tr('account.notifications'))),
      body: ListView.separated(
        padding: const EdgeInsets.all(20),
        itemCount: _items.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (_, i) {
          final n = _items[i];
          return FadeSlideIn(
            delay: Duration(milliseconds: 50 * i),
            child: QzCard(
              color: n.unread ? QzColors.brand50 : null,
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Container(
                  padding: const EdgeInsets.all(9),
                  decoration: BoxDecoration(color: n.kind == 'promo' ? QzColors.saffron500 : QzColors.brand600, borderRadius: BorderRadius.circular(12)),
                  child: Icon(
                    switch (n.kind) { 'payout' => Icons.account_balance_rounded, 'promo' => Icons.bolt_rounded, _ => Icons.payments_rounded },
                    color: Colors.white,
                    size: 20,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Expanded(child: Text(n.title.of(context), style: const TextStyle(fontWeight: FontWeight.w800))),
                      Text(timeAgo(context, n.minutesAgo), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
                    ]),
                    const SizedBox(height: 3),
                    Text(n.body.of(context), style: const TextStyle(color: QzColors.inkMuted, fontSize: 13.5, height: 1.35)),
                  ]),
                ),
              ]),
            ),
          );
        },
      ),
    );
  }
}
