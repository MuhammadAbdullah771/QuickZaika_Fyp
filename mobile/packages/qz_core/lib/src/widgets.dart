import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'format.dart';
import 'l10n.dart';
import 'mock_data.dart';
import 'models.dart';
import 'theme.dart';

/// Image bundled in qz_core. Falls back to a soft brand tile if the asset is missing.
class QzImage extends StatelessWidget {
  const QzImage(this.path, {super.key, this.fit = BoxFit.cover, this.radius = 0, this.width, this.height});
  final String path;
  final BoxFit fit;
  final double radius;
  final double? width;
  final double? height;

  @override
  Widget build(BuildContext context) {
    final img = Image.asset(
      path,
      package: qzPackage,
      fit: fit,
      width: width,
      height: height,
      errorBuilder: (_, _, _) => Container(
        width: width,
        height: height,
        color: QzColors.brand50,
        alignment: Alignment.center,
        child: const Icon(Icons.restaurant_rounded, color: QzColors.brand600),
      ),
    );
    return radius == 0 ? img : ClipRRect(borderRadius: BorderRadius.circular(radius), child: img);
  }
}

class QzLogo extends StatelessWidget {
  const QzLogo({super.key, this.height = 34, this.asset = logoAsset});
  final double height;
  final String asset;
  @override
  Widget build(BuildContext context) => Image.asset(asset, package: qzPackage, height: height, fit: BoxFit.contain);
}

/// Shrinks slightly while pressed, like the web app's `active:scale-[0.98]`.
class Pressable extends StatefulWidget {
  const Pressable({super.key, required this.child, this.onTap, this.scale = 0.97, this.haptic = false});
  final Widget child;
  final VoidCallback? onTap;
  final double scale;
  final bool haptic;
  @override
  State<Pressable> createState() => _PressableState();
}

class _PressableState extends State<Pressable> {
  bool _down = false;
  void _set(bool v) => setState(() => _down = v);

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTapDown: widget.onTap == null ? null : (_) => _set(true),
      onTapCancel: () => _set(false),
      onTapUp: (_) => _set(false),
      onTap: widget.onTap == null
          ? null
          : () {
              if (widget.haptic) HapticFeedback.lightImpact();
              widget.onTap!();
            },
      child: AnimatedScale(
        scale: _down ? widget.scale : 1,
        duration: const Duration(milliseconds: 140),
        curve: Curves.easeOut,
        child: widget.child,
      ),
    );
  }
}

/// Primary call-to-action: brand gradient, soft glow, optional leading icon and trailing text.
class GradientButton extends StatelessWidget {
  const GradientButton({
    super.key,
    required this.label,
    this.onPressed,
    this.icon,
    this.trailing,
    this.gradient = QzColors.brandGradient,
    this.foreground = Colors.white,
    this.height = 56,
  });
  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final String? trailing;
  final Gradient gradient;
  final Color foreground;
  final double height;

  @override
  Widget build(BuildContext context) {
    final enabled = onPressed != null;
    return Pressable(
      onTap: onPressed,
      haptic: true,
      child: AnimatedOpacity(
        opacity: enabled ? 1 : 0.45,
        duration: const Duration(milliseconds: 200),
        child: Container(
          height: height,
          padding: const EdgeInsets.symmetric(horizontal: 20),
          decoration: BoxDecoration(
            gradient: gradient,
            borderRadius: BorderRadius.circular(QzRadius.md + 2),
            boxShadow: enabled ? QzShadow.glow : null,
          ),
          child: Row(
            children: [
              if (icon != null) ...[Icon(icon, color: foreground, size: 22), const SizedBox(width: 10)],
              Expanded(
                child: Text(
                  label,
                  textAlign: trailing == null && icon == null ? TextAlign.center : TextAlign.start,
                  style: TextStyle(color: foreground, fontSize: 16, fontWeight: FontWeight.w800),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (trailing != null)
                Text(trailing!, style: TextStyle(color: foreground, fontSize: 16, fontWeight: FontWeight.w800)),
            ],
          ),
        ),
      ),
    );
  }
}

class QzCard extends StatelessWidget {
  const QzCard({super.key, required this.child, this.padding = const EdgeInsets.all(16), this.onTap, this.color, this.border = true});
  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;
  final Color? color;
  final bool border;

  @override
  Widget build(BuildContext context) {
    final box = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? QzColors.surface0,
        borderRadius: BorderRadius.circular(QzRadius.lg),
        border: border ? Border.all(color: QzColors.border) : null,
        boxShadow: QzShadow.card,
      ),
      child: child,
    );
    return onTap == null ? box : Pressable(onTap: onTap, child: box);
  }
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.title, {super.key, this.action, this.onAction, this.subtitle});
  final String title;
  final String? subtitle;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 12, 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: Theme.of(context).textTheme.titleLarge),
                if (subtitle != null) Text(subtitle!, style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
              ],
            ),
          ),
          if (action != null) TextButton(onPressed: onAction, child: Text(action!)),
        ],
      ),
    );
  }
}

class Tag extends StatelessWidget {
  const Tag(this.text, {super.key, this.color = QzColors.brand600, this.background = QzColors.brand50, this.icon});
  final String text;
  final Color color;
  final Color background;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: background, borderRadius: BorderRadius.circular(6)),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[Icon(icon, size: 13, color: color), const SizedBox(width: 4)],
          Text(text, style: TextStyle(color: color, fontSize: 11.5, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }
}

class RatingPill extends StatelessWidget {
  const RatingPill(this.rating, {super.key, this.count});
  final double rating;
  final int? count;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: QzColors.saffron50, borderRadius: BorderRadius.circular(999)),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        const Icon(Icons.star_rounded, size: 15, color: QzColors.saffron500),
        const SizedBox(width: 3),
        Text(rating.toStringAsFixed(1), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5)),
        if (count != null) Text(' (${count! >= 1000 ? '${(count! / 1000).toStringAsFixed(1)}k' : count})', style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
      ]),
    );
  }
}

/// Subtotal / delivery fee / discount / total, exactly as the SRS fee rules list them.
class FeeBreakdownView extends StatelessWidget {
  const FeeBreakdownView(this.fees, {super.key, this.couponCode});
  final FeeBreakdown fees;
  final String? couponCode;

  @override
  Widget build(BuildContext context) {
    Widget row(String l, String v, {Color? color, bool bold = false}) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 5),
          child: Row(children: [
            Expanded(child: Text(l, style: TextStyle(color: bold ? QzColors.ink : QzColors.inkMuted, fontWeight: bold ? FontWeight.w800 : FontWeight.w500, fontSize: bold ? 17 : 14.5))),
            Text(v, style: TextStyle(color: color ?? QzColors.ink, fontWeight: bold ? FontWeight.w900 : FontWeight.w700, fontSize: bold ? 18 : 14.5)),
          ]),
        );
    return Column(children: [
      row(context.tr('fees.subtotal'), formatPkr(context, fees.subtotal)),
      row(context.tr('fees.delivery'), fees.deliveryFee == 0 ? context.tr('common.free') : formatPkr(context, fees.deliveryFee),
          color: fees.deliveryFee == 0 ? QzColors.success600 : null),
      if (fees.discount > 0)
        row(couponCode == null ? context.tr('fees.discount') : '${context.tr('fees.discount')} ($couponCode)', '− ${formatPkr(context, fees.discount)}', color: QzColors.success600),
      const Padding(padding: EdgeInsets.symmetric(vertical: 6), child: Divider()),
      row(context.tr('fees.total'), formatPkr(context, fees.total), bold: true),
    ]);
  }
}

/// Vertical order timeline. Done steps are filled, the current one pulses.
class StatusTimeline extends StatelessWidget {
  const StatusTimeline({super.key, required this.steps, required this.current, this.times = const {}});
  final List<OrderStatus> steps;
  final OrderStatus current;
  final Map<OrderStatus, DateTime> times;

  @override
  Widget build(BuildContext context) {
    final at = steps.indexOf(current);
    return Column(
      children: [
        for (var i = 0; i < steps.length; i++)
          IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              SizedBox(
                width: 28,
                child: Column(children: [
                  _Dot(done: i < at, active: i == at),
                  if (i < steps.length - 1)
                    Expanded(
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 500),
                        width: 3,
                        margin: const EdgeInsets.symmetric(vertical: 3),
                        decoration: BoxDecoration(color: i < at ? QzColors.brand600 : QzColors.border, borderRadius: BorderRadius.circular(2)),
                      ),
                    ),
                ]),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 18, top: 2),
                  child: Row(children: [
                    Expanded(
                      child: Text(
                        steps[i].label(context),
                        style: TextStyle(
                          fontWeight: i == at ? FontWeight.w800 : FontWeight.w600,
                          color: i <= at ? QzColors.ink : QzColors.inkMuted,
                          fontSize: i == at ? 15.5 : 14.5,
                        ),
                      ),
                    ),
                    if (times[steps[i]] != null && i <= at)
                      Text(formatClock(context, times[steps[i]]!), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                  ]),
                ),
              ),
            ]),
          ),
      ],
    );
  }
}

class _Dot extends StatelessWidget {
  const _Dot({required this.done, required this.active});
  final bool done;
  final bool active;

  @override
  Widget build(BuildContext context) {
    final dot = AnimatedContainer(
      duration: const Duration(milliseconds: 400),
      width: 22,
      height: 22,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: done || active ? QzColors.brand600 : QzColors.surface0,
        border: Border.all(color: done || active ? QzColors.brand600 : QzColors.border, width: 2),
      ),
      child: done ? const Icon(Icons.check_rounded, size: 14, color: Colors.white) : null,
    );
    return active ? Pulse(child: dot) : dot;
  }
}

/// Soft radiating ring around [child], used for "live" indicators.
class Pulse extends StatefulWidget {
  const Pulse({super.key, required this.child, this.color = QzColors.brand600});
  final Widget child;
  final Color color;
  @override
  State<Pulse> createState() => _PulseState();
}

class _PulseState extends State<Pulse> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1600))..repeat();
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _c,
      builder: (_, child) => DecoratedBox(
        decoration: BoxDecoration(shape: BoxShape.circle, boxShadow: [
          BoxShadow(color: widget.color.withValues(alpha: 0.45 * (1 - _c.value)), spreadRadius: 10 * _c.value),
        ]),
        child: child,
      ),
      child: widget.child,
    );
  }
}

/// The 4-digit delivery PIN shown to the customer.
class PinDisplay extends StatelessWidget {
  const PinDisplay(this.pin, {super.key});
  final String pin;

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.ltr,
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        for (final d in pin.split(''))
          Container(
            width: 46,
            height: 54,
            margin: const EdgeInsets.symmetric(horizontal: 4),
            alignment: Alignment.center,
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12), boxShadow: QzShadow.card),
            child: Text(d, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: QzColors.navy900)),
          ),
      ]),
    );
  }
}

class QtyStepper extends StatelessWidget {
  const QtyStepper({super.key, required this.qty, required this.onChanged, this.min = 0, this.compact = false});
  final int qty;
  final int min;
  final bool compact;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final s = compact ? 32.0 : 40.0;
    Widget btn(IconData i, VoidCallback? f) => Pressable(
          onTap: f,
          haptic: true,
          child: Container(
            width: s,
            height: s,
            decoration: BoxDecoration(color: f == null ? QzColors.surface100 : QzColors.brand50, shape: BoxShape.circle),
            child: Icon(i, size: compact ? 18 : 22, color: f == null ? QzColors.borderStrong : QzColors.brand600),
          ),
        );
    return Row(mainAxisSize: MainAxisSize.min, children: [
      btn(qty <= min + 1 && min == 0 ? Icons.delete_outline_rounded : Icons.remove_rounded, qty > min ? () => onChanged(qty - 1) : null),
      SizedBox(
        width: compact ? 30 : 40,
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 220),
          transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
          child: Text('$qty', key: ValueKey(qty), textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w900, fontSize: compact ? 15 : 18)),
        ),
      ),
      btn(Icons.add_rounded, () => onChanged(qty + 1)),
    ]);
  }
}

/// Mascot, title, body and an optional action, for empty lists and blocked states.
class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.title, required this.body, this.action, this.onAction, this.icon});
  final String title;
  final String body;
  final String? action;
  final VoidCallback? onAction;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: FadeSlideIn(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            if (icon != null)
              Container(
                width: 96,
                height: 96,
                decoration: const BoxDecoration(color: QzColors.brand50, shape: BoxShape.circle),
                child: Icon(icon, size: 44, color: QzColors.brand600),
              )
            else
              const Floating(child: QzLogo(asset: mascotAsset, height: 140)),
            const SizedBox(height: 20),
            Text(title, textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text(body, textAlign: TextAlign.center, style: const TextStyle(color: QzColors.inkMuted, height: 1.45)),
            if (action != null) ...[
              const SizedBox(height: 22),
              SizedBox(width: 220, child: GradientButton(label: action!, onPressed: onAction, height: 50)),
            ],
          ]),
        ),
      ),
    );
  }
}

/// Fades and slides [child] in after [delay]. Use increasing delays for a stagger.
class FadeSlideIn extends StatefulWidget {
  const FadeSlideIn({super.key, required this.child, this.delay = Duration.zero, this.offset = 24});
  final Widget child;
  final Duration delay;
  final double offset;
  @override
  State<FadeSlideIn> createState() => _FadeSlideInState();
}

class _FadeSlideInState extends State<FadeSlideIn> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 520));
  late final _a = CurvedAnimation(parent: _c, curve: Curves.easeOutCubic);
  Timer? _t;

  @override
  void initState() {
    super.initState();
    if (widget.delay == Duration.zero) {
      _c.forward();
    } else {
      _t = Timer(widget.delay, () => mounted ? _c.forward() : null);
    }
  }

  @override
  void dispose() {
    _t?.cancel();
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _a,
      builder: (_, child) => Opacity(
        opacity: _a.value,
        child: Transform.translate(offset: Offset(0, widget.offset * (1 - _a.value)), child: child),
      ),
      child: widget.child,
    );
  }
}

/// Gentle up-and-down float, used for the mascot.
class Floating extends StatefulWidget {
  const Floating({super.key, required this.child, this.distance = 8});
  final Widget child;
  final double distance;
  @override
  State<Floating> createState() => _FloatingState();
}

class _FloatingState extends State<Floating> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 2400))..repeat(reverse: true);
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: _c,
        builder: (_, child) => Transform.translate(offset: Offset(0, -widget.distance * Curves.easeInOut.transform(_c.value)), child: child),
        child: widget.child,
      );
}

/// Small EN / اردو switch for app bars and the auth screens.
class LanguageToggle extends StatelessWidget {
  const LanguageToggle({super.key, this.light = false});
  final bool light;

  @override
  Widget build(BuildContext context) {
    final ur = context.isUrdu;
    return Pressable(
      onTap: LocaleController.instance.toggle,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
        decoration: BoxDecoration(
          color: light ? Colors.white.withValues(alpha: 0.16) : QzColors.surface0,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: light ? Colors.white24 : QzColors.border),
        ),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.translate_rounded, size: 16, color: light ? Colors.white : QzColors.brand600),
          const SizedBox(width: 6),
          Text(ur ? 'English' : 'اردو', style: TextStyle(fontWeight: FontWeight.w800, color: light ? Colors.white : QzColors.ink)),
        ]),
      ),
    );
  }
}

/// Selectable row with a radio-style indicator (avoids the deprecated Radio groupValue API).
class ChoiceTile extends StatelessWidget {
  const ChoiceTile({super.key, required this.selected, required this.title, this.subtitle, this.trailing, this.onTap, this.multi = false, this.leading});
  final bool selected;
  final bool multi;
  final String title;
  final String? subtitle;
  final String? trailing;
  final Widget? leading;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Pressable(
      onTap: onTap,
      scale: 0.985,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 220),
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
        decoration: BoxDecoration(
          color: selected ? QzColors.brand50 : QzColors.surface0,
          borderRadius: BorderRadius.circular(QzRadius.md),
          border: Border.all(color: selected ? QzColors.brand600 : QzColors.border, width: selected ? 1.6 : 1),
        ),
        child: Row(children: [
          if (leading != null) ...[leading!, const SizedBox(width: 12)],
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
              if (subtitle != null) Text(subtitle!, style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
            ]),
          ),
          if (trailing != null) Text(trailing!, style: const TextStyle(fontWeight: FontWeight.w700, color: QzColors.inkMuted)),
          const SizedBox(width: 10),
          AnimatedContainer(
            duration: const Duration(milliseconds: 220),
            width: 22,
            height: 22,
            decoration: BoxDecoration(
              shape: multi ? BoxShape.rectangle : BoxShape.circle,
              borderRadius: multi ? BorderRadius.circular(6) : null,
              color: selected ? QzColors.brand600 : Colors.transparent,
              border: Border.all(color: selected ? QzColors.brand600 : QzColors.borderStrong, width: 2),
            ),
            child: selected ? const Icon(Icons.check_rounded, size: 15, color: Colors.white) : null,
          ),
        ]),
      ),
    );
  }
}

/// Banner noting this is the design-phase build running on sample data.
class DemoNote extends StatelessWidget {
  const DemoNote({super.key});
  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(20, 8, 20, 0),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: QzColors.saffron50, borderRadius: BorderRadius.circular(QzRadius.md)),
      child: Row(children: [
        const Icon(Icons.science_outlined, color: QzColors.saffron700, size: 20),
        const SizedBox(width: 10),
        Expanded(child: Text(context.tr('common.demo'), style: const TextStyle(color: QzColors.saffron700, fontSize: 12.5, fontWeight: FontWeight.w600))),
      ]),
    );
  }
}

void showQzSnack(BuildContext context, String message, {IconData icon = Icons.check_circle_rounded}) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(
      content: Row(children: [Icon(icon, color: Colors.white, size: 20), const SizedBox(width: 10), Expanded(child: Text(message))]),
      duration: const Duration(seconds: 2),
    ));
}

/// "4 min ago" / "3 h ago" / "2 d ago".
String timeAgo(BuildContext context, int minutes) {
  if (minutes < 60) return context.tr('common.minAgo', {'n': '$minutes'});
  if (minutes < 1440) return context.tr('common.hAgo', {'n': '${minutes ~/ 60}'});
  return context.tr('common.dAgo', {'n': '${minutes ~/ 1440}'});
}
