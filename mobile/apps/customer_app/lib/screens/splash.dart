import 'dart:async';

import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'auth.dart';
import 'shell.dart';

/// Brand splash: logo scales in on a deep blue gradient, then hands off to onboarding.
class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});
  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1400))..forward();
  Timer? _t;

  @override
  void initState() {
    super.initState();
    _t = Timer(const Duration(milliseconds: 2200), () {
      if (!mounted) return;
      final next = !app.seenOnboarding ? const OnboardingScreen() : (app.signedIn ? const HomeShell() : const LoginScreen());
      Navigator.of(context).pushReplacement(PageRouteBuilder(
        transitionDuration: const Duration(milliseconds: 600),
        pageBuilder: (_, _, _) => next,
        transitionsBuilder: (_, a, _, child) => FadeTransition(opacity: a, child: child),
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
    final logo = CurvedAnimation(parent: _c, curve: const Interval(0, 0.6, curve: Curves.elasticOut));
    final text = CurvedAnimation(parent: _c, curve: const Interval(0.45, 1, curve: Curves.easeOutCubic));
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: QzColors.brandGradient),
        child: Stack(children: [
          // Soft rings behind the logo
          for (final s in [520.0, 380.0, 250.0])
            Center(
              child: ScaleTransition(
                scale: logo,
                child: Container(
                  width: s,
                  height: s,
                  decoration: BoxDecoration(shape: BoxShape.circle, color: Colors.white.withValues(alpha: 0.06)),
                ),
              ),
            ),
          Center(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              ScaleTransition(
                scale: logo,
                child: Container(
                  padding: const EdgeInsets.all(22),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(32),
                    boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.2), blurRadius: 40, offset: const Offset(0, 18))],
                  ),
                  child: const QzLogo(height: 64),
                ),
              ),
              const SizedBox(height: 28),
              FadeTransition(
                opacity: text,
                child: SlideTransition(
                  position: Tween(begin: const Offset(0, 0.4), end: Offset.zero).animate(text),
                  child: Text(context.tr('splash.tagline'), style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700)),
                ),
              ),
            ]),
          ),
          Positioned(
            left: 0,
            right: 0,
            bottom: 48,
            child: FadeTransition(
              opacity: text,
              child: const Center(child: SizedBox(width: 26, height: 26, child: CircularProgressIndicator(strokeWidth: 2.6, color: Colors.white))),
            ),
          ),
        ]),
      ),
    );
  }
}

/// Three-slide welcome with food photography, page dots and a language switch.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});
  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _pc = PageController();
  int _page = 0;

  static const _slides = [
    (img: 'assets/food/hero-biryani.webp', title: 'onb.t1', body: 'onb.b1', icon: Icons.restaurant_menu_rounded),
    (img: 'assets/food/grill.webp', title: 'onb.t2', body: 'onb.b2', icon: Icons.delivery_dining_rounded),
    (img: 'assets/food/hero-spread.webp', title: 'onb.t3', body: 'onb.b3', icon: Icons.payments_rounded),
  ];

  void _finish() {
    app.seenOnboarding = true;
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => const LoginScreen()));
  }

  @override
  void dispose() {
    _pc.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final last = _page == _slides.length - 1;
    return Scaffold(
      backgroundColor: QzColors.navy900,
      body: Stack(children: [
        PageView.builder(
          controller: _pc,
          itemCount: _slides.length,
          onPageChanged: (i) => setState(() => _page = i),
          itemBuilder: (_, i) => AnimatedBuilder(
            animation: _pc,
            builder: (_, child) {
              final delta = _pc.hasClients && _pc.position.haveDimensions ? (_pc.page! - i) : 0.0;
              return Transform.scale(scale: 1 + delta.abs() * 0.15, child: child);
            },
            child: QzImage(_slides[i].img),
          ),
        ),
        // Scrim
        const IgnorePointer(
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                stops: [0, 0.35, 0.62, 1],
                colors: [Color(0x66000000), Color(0x00000000), Color(0xCC0B1B4D), QzColors.navy900],
              ),
            ),
            child: SizedBox.expand(),
          ),
        ),
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(24, 12, 24, 24),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                const LanguageToggle(light: true),
                const Spacer(),
                if (!last) TextButton(onPressed: _finish, child: Text(context.tr('onb.skip'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700))),
              ]),
              const Spacer(),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 400),
                transitionBuilder: (c, a) => FadeTransition(opacity: a, child: SlideTransition(position: Tween(begin: const Offset(0, 0.15), end: Offset.zero).animate(a), child: c)),
                child: Column(
                  key: ValueKey(_page),
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(gradient: QzColors.saffronGradient, borderRadius: BorderRadius.circular(16)),
                      child: Icon(_slides[_page].icon, color: QzColors.navy900, size: 28),
                    ),
                    const SizedBox(height: 18),
                    Text(context.tr(_slides[_page].title), style: const TextStyle(color: Colors.white, fontSize: 32, height: 1.15, fontWeight: FontWeight.w900, letterSpacing: -0.5)),
                    const SizedBox(height: 12),
                    Text(context.tr(_slides[_page].body), style: TextStyle(color: Colors.white.withValues(alpha: 0.82), fontSize: 16, height: 1.5)),
                  ],
                ),
              ),
              const SizedBox(height: 28),
              Row(children: [
                for (var i = 0; i < _slides.length; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 300),
                    margin: const EdgeInsetsDirectional.only(end: 6),
                    width: i == _page ? 28 : 8,
                    height: 8,
                    decoration: BoxDecoration(color: i == _page ? QzColors.saffron500 : Colors.white38, borderRadius: BorderRadius.circular(99)),
                  ),
                const Spacer(),
                SizedBox(
                  width: last ? 190 : 130,
                  child: GradientButton(
                    label: context.tr(last ? 'onb.start' : 'onb.next'),
                    gradient: QzColors.saffronGradient,
                    foreground: QzColors.navy900,
                    height: 52,
                    onPressed: () => last ? _finish() : _pc.nextPage(duration: const Duration(milliseconds: 450), curve: Curves.easeOutCubic),
                  ),
                ),
              ]),
            ]),
          ),
        ),
      ]),
    );
  }
}
