import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';
import 'shell.dart';

/// Shared layout for auth screens: gradient header with mascot, white sheet below.
class AuthScaffold extends StatelessWidget {
  const AuthScaffold({super.key, required this.title, required this.subtitle, required this.children, this.back = false});
  final String title;
  final String subtitle;
  final List<Widget> children;
  final bool back;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: QzColors.surface0,
      body: CustomScrollView(slivers: [
        SliverToBoxAdapter(
          child: Container(
            decoration: const BoxDecoration(
              gradient: QzColors.brandGradient,
              borderRadius: BorderRadius.vertical(bottom: Radius.circular(36)),
            ),
            child: SafeArea(
              bottom: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 26),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    if (back)
                      IconButton(onPressed: () => Navigator.pop(context), icon: const BackButtonIcon(), color: Colors.white)
                    else
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
                        child: const QzLogo(height: 24),
                      ),
                    const Spacer(),
                    const LanguageToggle(light: true),
                  ]),
                  const SizedBox(height: 10),
                  Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                    Expanded(
                      child: FadeSlideIn(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(title, style: const TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w900, height: 1.15)),
                          const SizedBox(height: 6),
                          Text(subtitle, style: TextStyle(color: Colors.white.withValues(alpha: 0.85), fontSize: 15, height: 1.4)),
                        ]),
                      ),
                    ),
                    const Floating(child: QzLogo(asset: mascotAsset, height: 110)),
                  ]),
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

class _Label extends StatelessWidget {
  const _Label(this.text);
  final String text;
  @override
  Widget build(BuildContext context) =>
      Padding(padding: const EdgeInsets.only(bottom: 6, top: 14), child: Text(text, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)));
}

class PasswordField extends StatefulWidget {
  const PasswordField({super.key, this.hint});
  final String? hint;
  @override
  State<PasswordField> createState() => _PasswordFieldState();
}

class _PasswordFieldState extends State<PasswordField> {
  bool _hide = true;
  @override
  Widget build(BuildContext context) => TextField(
        obscureText: _hide,
        decoration: InputDecoration(
          hintText: widget.hint ?? '••••••••',
          prefixIcon: const Icon(Icons.lock_outline_rounded),
          suffixIcon: IconButton(onPressed: () => setState(() => _hide = !_hide), icon: Icon(_hide ? Icons.visibility_outlined : Icons.visibility_off_outlined)),
        ),
      );
}

void _enterApp(BuildContext context, {String? name}) {
  app.signIn(displayName: name);
  Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const HomeShell()), (_) => false);
}

class LoginScreen extends StatelessWidget {
  const LoginScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return AuthScaffold(
      title: context.tr('auth.welcomeBack'),
      subtitle: context.tr('auth.loginSub'),
      children: [
        _Label(context.tr('auth.phoneOrEmail')),
        TextField(
          keyboardType: TextInputType.emailAddress,
          decoration: InputDecoration(hintText: context.tr('auth.phoneHint'), prefixIcon: const Icon(Icons.person_outline_rounded)),
        ),
        _Label(context.tr('auth.password')),
        const PasswordField(),
        Align(
          alignment: AlignmentDirectional.centerEnd,
          child: TextButton(
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ForgotPasswordScreen())),
            child: Text(context.tr('auth.forgot')),
          ),
        ),
        const SizedBox(height: 6),
        GradientButton(label: context.tr('auth.signIn'), icon: Icons.login_rounded, onPressed: () => _enterApp(context)),
        const SizedBox(height: 18),
        Row(children: [
          const Expanded(child: Divider()),
          Padding(padding: const EdgeInsets.symmetric(horizontal: 12), child: Text(context.tr('auth.or'), style: const TextStyle(color: QzColors.inkMuted))),
          const Expanded(child: Divider()),
        ]),
        const SizedBox(height: 18),
        OutlinedButton.icon(
          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const RegisterScreen())),
          icon: const Icon(Icons.person_add_alt_1_rounded),
          label: Text(context.tr('auth.createAccount')),
        ),
        const SizedBox(height: 10),
        TextButton(
          onPressed: () {
            app.signedIn = false;
            Navigator.of(context).pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const HomeShell()), (_) => false);
          },
          child: Text(context.tr('auth.browseGuest')),
        ),
        const DemoNote(),
      ],
    );
  }
}

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});
  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _name = TextEditingController();
  bool _agree = true;

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AuthScaffold(
      back: true,
      title: context.tr('auth.createAccount'),
      subtitle: context.tr('auth.registerSub'),
      children: [
        _Label(context.tr('auth.fullName')),
        TextField(controller: _name, decoration: InputDecoration(hintText: 'Ali Raza', prefixIcon: const Icon(Icons.badge_outlined))),
        _Label(context.tr('auth.phone')),
        TextField(keyboardType: TextInputType.phone, decoration: InputDecoration(hintText: '03XX XXXXXXX', prefixIcon: const Icon(Icons.phone_outlined))),
        _Label(context.tr('auth.email')),
        TextField(keyboardType: TextInputType.emailAddress, decoration: InputDecoration(hintText: 'you@example.com', prefixIcon: const Icon(Icons.alternate_email_rounded))),
        _Label(context.tr('auth.password')),
        PasswordField(hint: context.tr('auth.passwordRule')),
        const SizedBox(height: 12),
        CheckboxListTile(
          value: _agree,
          onChanged: (v) => setState(() => _agree = v ?? false),
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
          title: Text(context.tr('auth.agree'), style: const TextStyle(fontSize: 13.5)),
        ),
        const SizedBox(height: 8),
        GradientButton(
          label: context.tr('auth.continue'),
          onPressed: _agree ? () => Navigator.push(context, MaterialPageRoute(builder: (_) => VerifyScreen(name: _name.text))) : null,
        ),
      ],
    );
  }
}

/// Email / phone verification with a 6-digit code and a resend countdown.
class VerifyScreen extends StatefulWidget {
  const VerifyScreen({super.key, this.name});
  final String? name;
  @override
  State<VerifyScreen> createState() => _VerifyScreenState();
}

class _VerifyScreenState extends State<VerifyScreen> {
  final _code = TextEditingController();

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AuthScaffold(
      back: true,
      title: context.tr('auth.verifyTitle'),
      subtitle: context.tr('auth.verifySub'),
      children: [
        const SizedBox(height: 6),
        Directionality(
          textDirection: TextDirection.ltr,
          child: TextField(
            controller: _code,
            autofocus: true,
            maxLength: 6,
            keyboardType: TextInputType.number,
            textAlign: TextAlign.center,
            onChanged: (_) => setState(() {}),
            style: const TextStyle(fontSize: 30, letterSpacing: 18, fontWeight: FontWeight.w900),
            decoration: const InputDecoration(counterText: '', hintText: '------'),
          ),
        ),
        const SizedBox(height: 8),
        Text(context.tr('auth.demoCode'), textAlign: TextAlign.center, style: const TextStyle(color: QzColors.inkMuted)),
        const SizedBox(height: 22),
        GradientButton(label: context.tr('auth.verify'), onPressed: _code.text.length == 6 ? () => _enterApp(context, name: widget.name) : null),
        const SizedBox(height: 10),
        TextButton(onPressed: () => showQzSnack(context, context.tr('auth.resent')), child: Text(context.tr('auth.resend'))),
      ],
    );
  }
}

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});
  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  bool _sent = false;

  @override
  Widget build(BuildContext context) {
    return AuthScaffold(
      back: true,
      title: context.tr('auth.forgotTitle'),
      subtitle: context.tr('auth.forgotSub'),
      children: _sent
          ? [
              QzCard(
                color: QzColors.success50,
                border: false,
                child: Row(children: [
                  const Icon(Icons.mark_email_read_rounded, color: QzColors.success600, size: 32),
                  const SizedBox(width: 14),
                  Expanded(child: Text(context.tr('auth.linkSent'), style: const TextStyle(fontWeight: FontWeight.w600, height: 1.4))),
                ]),
              ),
              const SizedBox(height: 20),
              OutlinedButton(onPressed: () => Navigator.pop(context), child: Text(context.tr('auth.backToLogin'))),
            ]
          : [
              _Label(context.tr('auth.email')),
              TextField(keyboardType: TextInputType.emailAddress, decoration: InputDecoration(hintText: 'you@example.com', prefixIcon: const Icon(Icons.alternate_email_rounded))),
              const SizedBox(height: 22),
              GradientButton(label: context.tr('auth.sendLink'), onPressed: () => setState(() => _sent = true)),
            ],
    );
  }
}
