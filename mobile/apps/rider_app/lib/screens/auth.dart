import 'dart:async';

import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'shell.dart';

class RiderSplash extends StatefulWidget {
  const RiderSplash({super.key});
  @override
  State<RiderSplash> createState() => _RiderSplashState();
}

class _RiderSplashState extends State<RiderSplash> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1600))..forward();
  Timer? _t;

  @override
  void initState() {
    super.initState();
    _t = Timer(const Duration(milliseconds: 2200), () {
      if (!mounted) return;
      Navigator.of(context).pushReplacement(PageRouteBuilder(
        transitionDuration: const Duration(milliseconds: 600),
        pageBuilder: (_, _, _) => const RiderLoginScreen(),
        transitionsBuilder: (_, a, _, c) => FadeTransition(opacity: a, child: c),
      ));
    });
  }

  @override
  void dispose() {
    _t?.cancel();
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ride = CurvedAnimation(parent: _c, curve: const Interval(0.1, 0.8, curve: Curves.easeOutCubic));
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: QzColors.navyGradient),
        child: Stack(children: [
          // Speed lines
          for (var i = 0; i < 5; i++)
            AnimatedBuilder(
              animation: _c,
              builder: (_, _) => PositionedDirectional(
                top: 220.0 + i * 70,
                start: -200 + 900 * ((_c.value + i * 0.17) % 1),
                child: Container(width: 120 - i * 12.0, height: 3, decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.08 + i * 0.03), borderRadius: BorderRadius.circular(3))),
              ),
            ),
          Center(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              SlideTransition(
                position: Tween(begin: const Offset(-1.5, 0), end: Offset.zero).animate(ride),
                child: Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(30)),
                  child: const QzLogo(asset: riderLogoAsset, height: 70),
                ),
              ),
              const SizedBox(height: 24),
              FadeTransition(
                opacity: ride,
                child: Text(context.tr('r.splash'), style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w800)),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Navy auth layout with the rider logo.
class _RiderAuthScaffold extends StatelessWidget {
  const _RiderAuthScaffold({required this.title, required this.subtitle, required this.children});
  final String title;
  final String subtitle;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: QzColors.surface0,
      body: CustomScrollView(slivers: [
        SliverToBoxAdapter(
          child: Container(
            decoration: const BoxDecoration(gradient: QzColors.navyGradient, borderRadius: BorderRadius.vertical(bottom: Radius.circular(36))),
            child: SafeArea(
              bottom: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
                        child: const QzLogo(asset: riderLogoAsset, height: 26),
                      ),
                    const Spacer(),
                    const LanguageToggle(light: true),
                  ]),
                  const SizedBox(height: 22),
                  FadeSlideIn(child: Text(title, style: const TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w900))),
                  const SizedBox(height: 6),
                  FadeSlideIn(
                    delay: const Duration(milliseconds: 80),
                    child: Text(subtitle, style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontSize: 15, height: 1.4)),
                  ),
                ]),
              ),
            ),
          ),
        ),
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(20, 24, 20, 32),
          sliver: SliverList.list(children: [
            for (var i = 0; i < children.length; i++) FadeSlideIn(delay: Duration(milliseconds: 60 * i), offset: 14, child: children[i]),
          ]),
        ),
      ]),
    );
  }
}

class RiderLoginScreen extends StatelessWidget {
  const RiderLoginScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return _RiderAuthScaffold(
      title: context.tr('r.loginTitle'),
      subtitle: context.tr('r.loginSub'),
      children: [
        TextField(keyboardType: TextInputType.phone, decoration: InputDecoration(labelText: context.tr('auth.phone'), hintText: '03XX XXXXXXX', prefixIcon: const Icon(Icons.phone_outlined))),
        const SizedBox(height: 12),
        TextField(obscureText: true, decoration: InputDecoration(labelText: context.tr('auth.password'), prefixIcon: const Icon(Icons.lock_outline_rounded))),
        const SizedBox(height: 22),
        GradientButton(
          label: context.tr('auth.signIn'),
          icon: Icons.two_wheeler_rounded,
          onPressed: () {
            rider.status = RiderStatus.approved;
            rider.signIn();
            Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const RiderShell()), (_) => false);
          },
        ),
        const SizedBox(height: 26),
        QzCard(
          color: QzColors.saffron50,
          border: false,
          child: Row(children: [
            const Icon(Icons.sports_motorsports_rounded, color: QzColors.saffron700, size: 34),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(context.tr('r.newRider'), style: const TextStyle(fontWeight: FontWeight.w800)),
                Text(context.tr('r.newRiderSub'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
              ]),
            ),
          ]),
        ),
        const SizedBox(height: 10),
        OutlinedButton(
          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ApplyScreen())),
          child: Text(context.tr('r.apply')),
        ),
        const DemoNote(),
      ],
    );
  }
}

/// Three-step rider application: personal details, vehicle, documents.
class ApplyScreen extends StatefulWidget {
  const ApplyScreen({super.key});
  @override
  State<ApplyScreen> createState() => _ApplyScreenState();
}

class _ApplyScreenState extends State<ApplyScreen> {
  int _step = 0;
  final _name = TextEditingController();
  String _vehicle = 'bike';
  final _docs = <String>{};
  static const _docKeys = ['cnicFront', 'cnicBack', 'license', 'registration', 'selfie'];

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  Widget _field(String label, String hint, IconData icon, {TextEditingController? c, TextInputType? type}) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: TextField(controller: c, keyboardType: type, decoration: InputDecoration(labelText: label, hintText: hint, prefixIcon: Icon(icon))),
      );

  @override
  Widget build(BuildContext context) {
    final steps = [context.tr('r.stepPersonal'), context.tr('r.stepVehicle'), context.tr('r.stepDocs')];
    final body = switch (_step) {
      0 => Column(children: [
          _field(context.tr('auth.fullName'), 'Bilal Ahmed', Icons.badge_outlined, c: _name),
          _field(context.tr('r.cnic'), '42101-1234567-1', Icons.credit_card_rounded, type: TextInputType.number),
          _field(context.tr('auth.phone'), '03XX XXXXXXX', Icons.phone_outlined, type: TextInputType.phone),
          _field(context.tr('r.city'), 'Karachi', Icons.location_city_rounded),
        ]),
      1 => Column(children: [
          for (final v in ['bike', 'scooter', 'bicycle'])
            ChoiceTile(
              selected: _vehicle == v,
              leading: Icon(v == 'bicycle' ? Icons.pedal_bike_rounded : (v == 'scooter' ? Icons.electric_moped_rounded : Icons.two_wheeler_rounded), color: QzColors.brand600),
              title: context.tr('r.v.$v'),
              onTap: () => setState(() => _vehicle = v),
            ),
          const SizedBox(height: 8),
          if (_vehicle != 'bicycle') ...[
            _field(context.tr('r.plate'), 'KHI-4471', Icons.pin_outlined),
            _field(context.tr('r.licenseNo'), 'LHR-123456', Icons.card_membership_rounded),
          ],
        ]),
      _ => Column(children: [
          for (final d in _docKeys)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: QzCard(
                onTap: () => setState(() => _docs.contains(d) ? _docs.remove(d) : _docs.add(d)),
                padding: const EdgeInsets.all(14),
                child: Row(children: [
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 250),
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(color: _docs.contains(d) ? QzColors.success50 : QzColors.brand50, borderRadius: BorderRadius.circular(12)),
                    child: Icon(_docs.contains(d) ? Icons.check_circle_rounded : Icons.upload_file_rounded, color: _docs.contains(d) ? QzColors.success600 : QzColors.brand600),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(context.tr('r.doc.$d'), style: const TextStyle(fontWeight: FontWeight.w800)),
                      Text(_docs.contains(d) ? context.tr('r.uploaded') : context.tr('r.tapUpload'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                    ]),
                  ),
                ]),
              ),
            ),
        ]),
    };

    return Scaffold(
      appBar: AppBar(title: Text(context.tr('r.apply'))),
      body: ListView(padding: const EdgeInsets.fromLTRB(20, 4, 20, 24), children: [
        // Step indicator
        Row(children: [
          for (var i = 0; i < steps.length; i++) ...[
            Expanded(
              child: Column(children: [
                AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  height: 6,
                  decoration: BoxDecoration(gradient: i <= _step ? QzColors.brandGradient : null, color: i <= _step ? null : QzColors.border, borderRadius: BorderRadius.circular(9)),
                ),
                const SizedBox(height: 6),
                Text(steps[i], style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: i <= _step ? QzColors.brand600 : QzColors.inkMuted)),
              ]),
            ),
            if (i < steps.length - 1) const SizedBox(width: 8),
          ],
        ]),
        const SizedBox(height: 22),
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 300),
          transitionBuilder: (c, a) => FadeTransition(opacity: a, child: SlideTransition(position: Tween(begin: const Offset(0.08, 0), end: Offset.zero).animate(a), child: c)),
          child: KeyedSubtree(key: ValueKey(_step), child: body),
        ),
      ]),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: Row(children: [
            if (_step > 0) ...[
              SizedBox(width: 110, child: OutlinedButton(onPressed: () => setState(() => _step--), child: Text(context.tr('common.back')))),
              const SizedBox(width: 10),
            ],
            Expanded(
              child: GradientButton(
                label: _step == 2 ? context.tr('r.submit') : context.tr('auth.continue'),
                onPressed: _step == 2 && _docs.length < _docKeys.length
                    ? null
                    : () {
                        if (_step < 2) {
                          setState(() => _step++);
                        } else {
                          rider.submitApplication(_name.text);
                          Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const PendingScreen()), (_) => false);
                        }
                      },
              ),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Shown after applying, until an admin approves the rider (SRS: riders need approval).
class PendingScreen extends StatelessWidget {
  const PendingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    Widget row(IconData i, String t, bool done, {bool active = false}) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Row(children: [
            active
                ? Pulse(color: QzColors.saffron500, child: CircleAvatar(radius: 16, backgroundColor: QzColors.saffron500, child: Icon(i, size: 18, color: QzColors.navy900)))
                : CircleAvatar(radius: 16, backgroundColor: done ? QzColors.success600 : QzColors.surface100, child: Icon(done ? Icons.check_rounded : i, size: 18, color: done ? Colors.white : QzColors.inkMuted)),
            const SizedBox(width: 12),
            Expanded(child: Text(t, style: TextStyle(fontWeight: FontWeight.w700, color: done || active ? QzColors.ink : QzColors.inkMuted))),
          ]),
        );

    return Scaffold(
      backgroundColor: QzColors.surface0,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            const Align(alignment: AlignmentDirectional.centerEnd, child: LanguageToggle()),
            const Spacer(),
            const Center(child: Floating(child: QzLogo(asset: mascotAsset, height: 150))),
            const SizedBox(height: 20),
            Text(context.tr('r.pendingTitle'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 8),
            Text(context.tr('r.pendingBody'), textAlign: TextAlign.center, style: const TextStyle(color: QzColors.inkMuted, height: 1.45)),
            const SizedBox(height: 22),
            QzCard(
              child: Column(children: [
                row(Icons.assignment_turned_in_rounded, context.tr('r.p.submitted'), true),
                row(Icons.manage_search_rounded, context.tr('r.p.review'), false, active: true),
                row(Icons.verified_user_rounded, context.tr('r.p.approved'), false),
              ]),
            ),
            const Spacer(),
            GradientButton(
              label: context.tr('r.simApprove'),
              icon: Icons.fast_forward_rounded,
              onPressed: () {
                rider.approve();
                Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const RiderShell()), (_) => false);
              },
            ),
            TextButton(
              onPressed: () {
                rider.signOut();
                Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const RiderLoginScreen()), (_) => false);
              },
              child: Text(context.tr('account.logout')),
            ),
          ]),
        ),
      ),
    );
  }
}
