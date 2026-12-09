import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'auth.dart';
import 'home.dart';
import 'shell.dart';

class AccountScreen extends StatelessWidget {
  const AccountScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        if (!app.signedIn) {
          return Scaffold(appBar: AppBar(title: Text(context.tr('nav.account'))), body: SignInPrompt(body: context.tr('auth.accountNeeds')));
        }
        final delivered = app.orders.where((o) => o.status == OrderStatus.delivered).length;
        return Scaffold(
          body: ListView(padding: EdgeInsets.zero, children: [
            Container(
              decoration: const BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.vertical(bottom: Radius.circular(30))),
              child: SafeArea(
                bottom: false,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 14, 20, 22),
                  child: Column(children: [
                    Row(children: [
                      CircleAvatar(
                        radius: 32,
                        backgroundColor: QzColors.saffron500,
                        child: Text(app.name.characters.first, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: QzColors.navy900)),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(app.name, style: const TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w900)),
                          Text(app.phone, style: const TextStyle(color: Colors.white70)),
                        ]),
                      ),
                      IconButton(
                        onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const EditProfileScreen())),
                        icon: const Icon(Icons.edit_outlined, color: Colors.white),
                      ),
                    ]),
                    const SizedBox(height: 18),
                    Row(children: [
                      _Stat(value: '$delivered', label: context.tr('account.orders')),
                      _Stat(value: '${app.favorites.length}', label: context.tr('account.favourites')),
                      _Stat(value: '${app.addresses.length}', label: context.tr('account.addresses')),
                    ]),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: 8),
            _Group(children: [
              _Item(Icons.location_on_outlined, context.tr('account.addresses'), () => _go(context, const AddressesScreen())),
              _Item(Icons.favorite_border_rounded, context.tr('account.favourites'), () => _go(context, const FavouritesScreen())),
              _Item(Icons.notifications_none_rounded, context.tr('account.notifications'), () => _go(context, const NotificationsScreen())),
            ]),
            _Group(children: [
              _Item(Icons.support_agent_rounded, context.tr('support.title'), () => _go(context, const SupportScreen())),
              _Item(Icons.rate_review_outlined, context.tr('fb.button'), () => showFeedbackSheet(context, role: FeedbackRole.customer, source: 'Quick Zaika app · Account')),
              _Item(Icons.translate_rounded, context.tr('account.language'), () => showLanguageSheet(context), trailing: context.isUrdu ? 'اردو' : 'English'),
              _Item(Icons.info_outline_rounded, context.tr('account.about'), () => showAboutDialog(
                    context: context,
                    applicationName: 'Quick Zaika',
                    applicationVersion: '0.1.0 · design preview',
                    applicationIcon: const QzLogo(height: 40),
                  )),
            ]),
            _Group(children: [
              _Item(Icons.logout_rounded, context.tr('account.logout'), () {
                app.signOut();
                Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const LoginScreen()), (_) => false);
              }, danger: true),
            ]),
            const DemoNote(),
            const SizedBox(height: 24),
          ]),
        );
      },
    );
  }
}

void _go(BuildContext context, Widget page) => Navigator.push(context, MaterialPageRoute(builder: (_) => page));

class _Stat extends StatelessWidget {
  const _Stat({required this.value, required this.label});
  final String value;
  final String label;
  @override
  Widget build(BuildContext context) => Expanded(
        child: Container(
          margin: const EdgeInsets.symmetric(horizontal: 4),
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(14)),
          child: Column(children: [
            Text(value, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 19)),
            Text(label, style: const TextStyle(color: Colors.white70, fontSize: 12)),
          ]),
        ),
      );
}

class _Group extends StatelessWidget {
  const _Group({required this.children});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
        child: QzCard(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: Column(children: [
            for (var i = 0; i < children.length; i++) ...[if (i > 0) const Divider(indent: 56), children[i]],
          ]),
        ),
      );
}

class _Item extends StatelessWidget {
  const _Item(this.icon, this.label, this.onTap, {this.trailing, this.danger = false});
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final String? trailing;
  final bool danger;
  @override
  Widget build(BuildContext context) => ListTile(
        onTap: onTap,
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(color: danger ? QzColors.danger50 : QzColors.brand50, borderRadius: BorderRadius.circular(10)),
          child: Icon(icon, size: 20, color: danger ? QzColors.danger600 : QzColors.brand600),
        ),
        title: Text(label, style: TextStyle(fontWeight: FontWeight.w700, color: danger ? QzColors.danger600 : QzColors.ink)),
        trailing: Row(mainAxisSize: MainAxisSize.min, children: [
          if (trailing != null) Text(trailing!, style: const TextStyle(color: QzColors.inkMuted, fontWeight: FontWeight.w600)),
          if (!danger) const Icon(Icons.chevron_right_rounded, color: QzColors.borderStrong),
        ]),
      );
}

void showLanguageSheet(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    builder: (ctx) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(context.tr('account.language'), style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 14),
          for (final l in [('en', 'English', 'English'), ('ur', 'اردو', 'Urdu · right to left')])
            ChoiceTile(
              selected: LocaleController.instance.value.languageCode == l.$1,
              title: l.$2,
              subtitle: l.$3,
              onTap: () {
                LocaleController.instance.set(l.$1);
                Navigator.pop(ctx);
              },
            ),
        ]),
      ),
    ),
  );
}

/// Quick address switcher opened from the home header.
void showAddressPicker(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    builder: (ctx) => ListenableBuilder(
      listenable: app,
      builder: (ctx, _) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(context.tr('address.choose'), style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 14),
            for (final a in app.addresses)
              ChoiceTile(
                selected: app.address.id == a.id,
                leading: Icon(a.icon == 'work' ? Icons.work_outline_rounded : Icons.home_outlined, color: QzColors.brand600),
                title: a.label.of(context),
                subtitle: '${a.line}, ${a.area.of(context)}',
                onTap: () {
                  app.selectAddress(a);
                  Navigator.pop(ctx);
                },
              ),
            const SizedBox(height: 6),
            OutlinedButton.icon(
              onPressed: () {
                Navigator.pop(ctx);
                _go(context, const AddAddressScreen());
              },
              icon: const Icon(Icons.add_location_alt_outlined),
              label: Text(context.tr('address.add')),
            ),
          ]),
        ),
      ),
    ),
  );
}

class AddressesScreen extends StatelessWidget {
  const AddressesScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) => Scaffold(
        appBar: AppBar(title: Text(context.tr('account.addresses'))),
        body: ListView(padding: const EdgeInsets.all(20), children: [
          for (final a in app.addresses)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: QzCard(
                onTap: () => app.selectAddress(a),
                child: Row(children: [
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(color: QzColors.brand50, borderRadius: BorderRadius.circular(12)),
                    child: Icon(a.icon == 'work' ? Icons.work_outline_rounded : Icons.home_outlined, color: QzColors.brand600),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(a.label.of(context), style: const TextStyle(fontWeight: FontWeight.w800)),
                      Text('${a.line}, ${a.area.of(context)}', style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
                    ]),
                  ),
                  if (app.address.id == a.id) Tag(context.tr('address.default'), color: QzColors.success600, background: QzColors.success50),
                ]),
              ),
            ),
        ]),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: () => _go(context, const AddAddressScreen()),
          icon: const Icon(Icons.add_location_alt_rounded),
          label: Text(context.tr('address.add')),
        ),
      ),
    );
  }
}

class AddAddressScreen extends StatefulWidget {
  const AddAddressScreen({super.key});
  @override
  State<AddAddressScreen> createState() => _AddAddressScreenState();
}

class _AddAddressScreenState extends State<AddAddressScreen> {
  final _line = TextEditingController();
  String _label = 'home';

  @override
  void dispose() {
    _line.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(context.tr('address.add'))),
      body: ListView(padding: const EdgeInsets.all(20), children: [
        Stack(alignment: Alignment.center, children: [
          const MapPreview(showRider: false, progress: 0, height: 200),
          Floating(
            child: Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(color: QzColors.brand600, shape: BoxShape.circle, boxShadow: QzShadow.glow),
              child: const Icon(Icons.my_location_rounded, color: Colors.white),
            ),
          ),
        ]),
        const SizedBox(height: 8),
        Text(context.tr('address.mapNote'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
        const SizedBox(height: 16),
        Wrap(spacing: 8, children: [
          for (final l in ['home', 'work', 'other'])
            ChoiceChip(
              label: Text(context.tr('address.$l')),
              selected: _label == l,
              selectedColor: QzColors.brand50,
              onSelected: (_) => setState(() => _label = l),
            ),
        ]),
        const SizedBox(height: 14),
        TextField(controller: _line, decoration: InputDecoration(hintText: context.tr('address.lineHint'), prefixIcon: const Icon(Icons.home_work_outlined))),
        const SizedBox(height: 12),
        TextField(decoration: InputDecoration(hintText: context.tr('address.areaHint'), prefixIcon: const Icon(Icons.map_outlined))),
        const SizedBox(height: 12),
        TextField(decoration: InputDecoration(hintText: context.tr('address.landmarkHint'), prefixIcon: const Icon(Icons.flag_outlined))),
      ]),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: GradientButton(
            label: context.tr('address.save'),
            onPressed: () {
              final text = context.tr('address.$_label');
              app.addAddress(Address('a${DateTime.now().millisecondsSinceEpoch}', LocalText(text, text),
                  _line.text.trim().isEmpty ? 'House 9, Street 3' : _line.text.trim(), const LocalText('Karachi', 'کراچی'),
                  icon: _label == 'work' ? 'work' : 'home'));
              Navigator.pop(context);
              showQzSnack(context, context.tr('address.saved'));
            },
          ),
        ),
      ),
    );
  }
}

class FavouritesScreen extends StatelessWidget {
  const FavouritesScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) {
        final favs = MockApi.restaurants.where((r) => app.favorites.contains(r.id)).toList();
        return Scaffold(
          appBar: AppBar(title: Text(context.tr('account.favourites'))),
          body: favs.isEmpty
              ? EmptyState(title: context.tr('fav.emptyTitle'), body: context.tr('fav.emptyBody'), icon: Icons.favorite_border_rounded)
              : ListView.separated(
                  padding: const EdgeInsets.all(20),
                  itemCount: favs.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 16),
                  itemBuilder: (_, i) => RestaurantCard(r: favs[i]),
                ),
        );
      },
    );
  }
}

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});
  @override
  Widget build(BuildContext context) {
    IconData icon(String k) => switch (k) {
          'promo' => Icons.local_offer_rounded,
          'support' => Icons.support_agent_rounded,
          'review' => Icons.star_rounded,
          _ => Icons.delivery_dining_rounded,
        };
    return Scaffold(
      appBar: AppBar(title: Text(context.tr('account.notifications'))),
      body: ListView.separated(
        padding: const EdgeInsets.all(20),
        itemCount: MockApi.notices.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (_, i) {
          final n = MockApi.notices[i];
          return FadeSlideIn(
            delay: Duration(milliseconds: 50 * i),
            child: QzCard(
              color: n.unread ? QzColors.brand50 : null,
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Container(
                  padding: const EdgeInsets.all(9),
                  decoration: BoxDecoration(color: n.kind == 'promo' ? QzColors.saffron500 : QzColors.brand600, borderRadius: BorderRadius.circular(12)),
                  child: Icon(icon(n.kind), color: Colors.white, size: 20),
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

class SupportScreen extends StatelessWidget {
  const SupportScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: app,
      builder: (context, _) => Scaffold(
        appBar: AppBar(title: Text(context.tr('support.title'))),
        body: ListView(padding: const EdgeInsets.all(20), children: [
          QzCard(
            color: QzColors.navy900,
            border: false,
            child: Row(children: [
              const Floating(child: QzLogo(asset: mascotAsset, height: 74)),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(context.tr('support.heroTitle'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 17)),
                  const SizedBox(height: 4),
                  Text(context.tr('support.heroBody'), style: const TextStyle(color: Colors.white70, fontSize: 13, height: 1.35)),
                ]),
              ),
            ]),
          ),
          SectionTitle(context.tr('support.tickets')),
          for (final t in app.tickets)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: QzCard(
                child: Row(children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(t.subject.of(context), style: const TextStyle(fontWeight: FontWeight.w800)),
                      Text('${t.code} · ${timeAgo(context, t.daysAgo * 1440 + 30)}', style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                    ]),
                  ),
                  switch (t.status) {
                    'resolved' => Tag(context.tr('support.s.resolved'), color: QzColors.success600, background: QzColors.success50),
                    'in_progress' => Tag(context.tr('support.s.in_progress'), color: QzColors.warning600, background: QzColors.warning50),
                    _ => Tag(context.tr('support.s.open'), color: QzColors.brand600, background: QzColors.brand50),
                  },
                ]),
              ),
            ),
        ]),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: () => _go(context, const NewTicketScreen()),
          icon: const Icon(Icons.add_comment_rounded),
          label: Text(context.tr('support.new')),
        ),
      ),
    );
  }
}

class NewTicketScreen extends StatefulWidget {
  const NewTicketScreen({super.key, this.orderCode});
  final String? orderCode;
  @override
  State<NewTicketScreen> createState() => _NewTicketScreenState();
}

class _NewTicketScreenState extends State<NewTicketScreen> {
  String _topic = 'missing';
  static const _topics = ['missing', 'late', 'quality', 'rider', 'payment', 'other'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(context.tr('support.new'))),
      body: ListView(padding: const EdgeInsets.all(20), children: [
        if (widget.orderCode != null) ...[
          Tag('${context.tr('orders.code')} ${widget.orderCode}', icon: Icons.receipt_long_rounded),
          const SizedBox(height: 14),
        ],
        Text(context.tr('support.topic'), style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 10),
        for (final t in _topics) ChoiceTile(selected: _topic == t, title: context.tr('support.t.$t'), onTap: () => setState(() => _topic = t)),
        const SizedBox(height: 8),
        TextField(maxLines: 5, decoration: InputDecoration(hintText: context.tr('support.describe'))),
        const SizedBox(height: 12),
        OutlinedButton.icon(onPressed: () => showQzSnack(context, context.tr('support.photoSoon'), icon: Icons.photo_camera_rounded), icon: const Icon(Icons.add_a_photo_outlined), label: Text(context.tr('support.photo'))),
      ]),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: GradientButton(
            label: context.tr('support.submit'),
            onPressed: () {
              app.addTicket(context.tr('support.t.$_topic'));
              Navigator.pop(context);
              showQzSnack(context, context.tr('support.sent'));
            },
          ),
        ),
      ),
    );
  }
}

class EditProfileScreen extends StatefulWidget {
  const EditProfileScreen({super.key});
  @override
  State<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends State<EditProfileScreen> {
  late final _name = TextEditingController(text: app.name);
  late final _phone = TextEditingController(text: app.phone);

  @override
  void dispose() {
    _name.dispose();
    _phone.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(context.tr('account.edit'))),
      body: ListView(padding: const EdgeInsets.all(20), children: [
        Center(
          child: Stack(children: [
            CircleAvatar(radius: 46, backgroundColor: QzColors.saffron500, child: Text(app.name.characters.first, style: const TextStyle(fontSize: 36, fontWeight: FontWeight.w900, color: QzColors.navy900))),
            const PositionedDirectional(
              end: 0,
              bottom: 0,
              child: CircleAvatar(radius: 16, backgroundColor: QzColors.brand600, child: Icon(Icons.camera_alt_rounded, size: 16, color: Colors.white)),
            ),
          ]),
        ),
        const SizedBox(height: 20),
        TextField(controller: _name, decoration: InputDecoration(labelText: context.tr('auth.fullName'), prefixIcon: const Icon(Icons.badge_outlined))),
        const SizedBox(height: 12),
        TextField(controller: _phone, decoration: InputDecoration(labelText: context.tr('auth.phone'), prefixIcon: const Icon(Icons.phone_outlined))),
        const SizedBox(height: 12),
        TextField(enabled: false, controller: TextEditingController(text: app.email), decoration: InputDecoration(labelText: context.tr('auth.email'), prefixIcon: const Icon(Icons.alternate_email_rounded))),
      ]),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: GradientButton(
            label: context.tr('common.save'),
            onPressed: () {
              app
                ..name = _name.text.trim().isEmpty ? app.name : _name.text.trim()
                ..phone = _phone.text.trim();
              app.signIn();
              Navigator.pop(context);
              showQzSnack(context, context.tr('account.saved'));
            },
          ),
        ),
      ),
    );
  }
}
