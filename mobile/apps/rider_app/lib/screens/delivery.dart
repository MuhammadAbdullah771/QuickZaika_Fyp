import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';

/// Active delivery: pickup → drop-off → PIN check (5 attempts) → cash collected.
class DeliveryScreen extends StatelessWidget {
  const DeliveryScreen({super.key});

  static const _progress = {
    DeliveryStep.toRestaurant: 0.12,
    DeliveryStep.atRestaurant: 0.0,
    DeliveryStep.toCustomer: 0.55,
    DeliveryStep.atCustomer: 1.0,
  };

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: rider,
      builder: (context, _) {
        final job = rider.active;
        if (job == null) return const Scaffold();
        final step = rider.step;
        final toStore = step.index <= DeliveryStep.atRestaurant.index;

        return Scaffold(
          appBar: AppBar(
            title: Text(job.orderCode),
            actions: [
              IconButton(onPressed: () => showQzSnack(context, context.tr('r.supportCall'), icon: Icons.support_agent_rounded), icon: const Icon(Icons.support_agent_rounded)),
            ],
          ),
          body: ListView(padding: const EdgeInsets.fromLTRB(20, 0, 20, 24), children: [
            _StepBar(step: step),
            const SizedBox(height: 14),
            if (step != DeliveryStep.atCustomer)
              Stack(children: [
                MapPreview(progress: _progress[step]!, height: 210),
                PositionedDirectional(
                  end: 12,
                  bottom: 12,
                  child: FilledButton.icon(
                    style: FilledButton.styleFrom(minimumSize: const Size(0, 42), backgroundColor: QzColors.navy900),
                    onPressed: () => showQzSnack(context, context.tr('r.openingMaps'), icon: Icons.navigation_rounded),
                    icon: const Icon(Icons.navigation_rounded, size: 18),
                    label: Text(context.tr('r.navigate')),
                  ),
                ),
              ]),
            if (step != DeliveryStep.atCustomer) const SizedBox(height: 14),
            QzCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  CircleAvatar(
                    radius: 22,
                    backgroundColor: toStore ? QzColors.saffron500 : QzColors.navy900,
                    child: Icon(toStore ? Icons.storefront_rounded : Icons.home_rounded, color: Colors.white),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(toStore ? context.tr('r.pickupFrom') : context.tr('r.deliverTo'), style: const TextStyle(color: QzColors.inkMuted, fontSize: 12.5)),
                      Text(toStore ? job.restaurant.of(context) : job.customerName, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16.5)),
                    ]),
                  ),
                  IconButton.filledTonal(onPressed: () => showQzSnack(context, context.tr('track.calling'), icon: Icons.call_rounded), icon: const Icon(Icons.call_rounded)),
                ]),
                const SizedBox(height: 10),
                Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Icon(Icons.location_on_outlined, size: 18, color: QzColors.inkMuted),
                  const SizedBox(width: 6),
                  Expanded(child: Text(toStore ? job.pickupAddress.of(context) : job.dropAddress.of(context), style: const TextStyle(color: QzColors.inkMuted))),
                ]),
                const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Divider()),
                Row(children: [
                  _Info(label: context.tr('r.items'), value: '${job.items}'),
                  _Info(label: context.tr('r.distance'), value: formatKm(context, toStore ? job.pickupKm : job.dropKm)),
                  _Info(label: context.tr('r.earn'), value: formatPkr(context, job.payout)),
                ]),
              ]),
            ),
            const SizedBox(height: 14),
            QzCard(
              color: QzColors.success50,
              border: false,
              child: Row(children: [
                const Icon(Icons.payments_rounded, color: QzColors.success600, size: 28),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(context.tr('r.cashToCollect'), style: const TextStyle(color: QzColors.success600, fontWeight: FontWeight.w700)),
                    Text(formatPkr(context, job.cashToCollect), style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 22, color: QzColors.success600)),
                  ]),
                ),
                Tag(context.tr('checkout.codShort'), color: Colors.white, background: QzColors.success600),
              ]),
            ),
            if (step == DeliveryStep.atRestaurant) ...[
              const SizedBox(height: 14),
              QzCard(
                child: Row(children: [
                  const Icon(Icons.receipt_long_rounded, color: QzColors.brand600),
                  const SizedBox(width: 12),
                  Expanded(child: Text(context.tr('r.showCode', {'code': job.orderCode}), style: const TextStyle(fontWeight: FontWeight.w700, height: 1.4))),
                ]),
              ),
            ],
            if (step == DeliveryStep.atCustomer) ...[
              const SizedBox(height: 14),
              _PinEntry(job: job),
            ],
            if (step.index >= DeliveryStep.toCustomer.index) ...[
              const SizedBox(height: 8),
              TextButton.icon(
                style: TextButton.styleFrom(foregroundColor: QzColors.danger600),
                onPressed: () => _failSheet(context),
                icon: const Icon(Icons.report_gmailerrorred_rounded),
                label: Text(context.tr('r.cantDeliver')),
              ),
            ],
          ]),
          bottomNavigationBar: step == DeliveryStep.atCustomer
              ? null
              : SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                    child: _SlideToConfirm(
                      key: ValueKey(step),
                      label: context.tr('r.action.${step.name}'),
                      onConfirmed: rider.nextStep,
                    ),
                  ),
                ),
        );
      },
    );
  }

  void _failSheet(BuildContext context) {
    const reasons = ['unreachable', 'wrongAddress', 'refused', 'unsafe', 'other'];
    var picked = reasons.first;
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, set) => SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.tr('r.failTitle'), style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 4),
              Text(context.tr('r.failBody'), style: const TextStyle(color: QzColors.inkMuted)),
              const SizedBox(height: 14),
              for (final r in reasons) ChoiceTile(selected: picked == r, title: context.tr('r.fail.$r'), onTap: () => set(() => picked = r)),
              const SizedBox(height: 8),
              GradientButton(
                label: context.tr('r.failConfirm'),
                gradient: const LinearGradient(colors: [QzColors.danger600, Color(0xFFB91C1C)]),
                onPressed: () {
                  rider.fail(picked);
                  Navigator.pop(ctx);
                  Navigator.pop(context);
                  showQzSnack(context, context.tr('r.failed'), icon: Icons.info_rounded);
                },
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

class _Info extends StatelessWidget {
  const _Info({required this.label, required this.value});
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => Expanded(
        child: Column(children: [
          Text(value, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15.5)),
          Text(label, style: const TextStyle(color: QzColors.inkMuted, fontSize: 12)),
        ]),
      );
}

class _StepBar extends StatelessWidget {
  const _StepBar({required this.step});
  final DeliveryStep step;
  @override
  Widget build(BuildContext context) {
    return Row(children: [
      for (final s in DeliveryStep.values) ...[
        Expanded(
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 400),
            height: 6,
            decoration: BoxDecoration(
              gradient: s.index <= step.index ? QzColors.brandGradient : null,
              color: s.index <= step.index ? null : QzColors.border,
              borderRadius: BorderRadius.circular(9),
            ),
          ),
        ),
        if (s != DeliveryStep.values.last) const SizedBox(width: 6),
      ],
    ]);
  }
}

/// Drag the knob to the end to confirm a step, so taps in a pocket don't advance a delivery.
class _SlideToConfirm extends StatefulWidget {
  const _SlideToConfirm({super.key, required this.label, required this.onConfirmed});
  final String label;
  final VoidCallback onConfirmed;
  @override
  State<_SlideToConfirm> createState() => _SlideToConfirmState();
}

class _SlideToConfirmState extends State<_SlideToConfirm> {
  double _x = 0;
  bool _done = false;

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return LayoutBuilder(builder: (context, c) {
      const knob = 52.0;
      final max = c.maxWidth - knob - 8;
      return GestureDetector(
        onHorizontalDragUpdate: _done ? null : (d) => setState(() => _x = (_x + (rtl ? -d.delta.dx : d.delta.dx)).clamp(0, max)),
        onHorizontalDragEnd: _done
            ? null
            : (_) {
                if (_x > max * 0.85) {
                  HapticFeedback.mediumImpact();
                  setState(() {
                    _x = max;
                    _done = true;
                  });
                  Future<void>.delayed(const Duration(milliseconds: 250), widget.onConfirmed);
                } else {
                  setState(() => _x = 0);
                }
              },
        child: Container(
          height: 60,
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(gradient: QzColors.brandGradient, borderRadius: BorderRadius.circular(99), boxShadow: QzShadow.glow),
          child: Stack(children: [
            Center(
              child: Opacity(
                opacity: (1 - _x / max).clamp(0.0, 1.0),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  const SizedBox(width: 56),
                  Flexible(child: Text(widget.label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 16))),
                  const SizedBox(width: 6),
                  const Icon(Icons.keyboard_double_arrow_right_rounded, color: Colors.white70),
                ]),
              ),
            ),
            AnimatedPositionedDirectional(
              duration: Duration(milliseconds: _x == 0 ? 250 : 0),
              curve: Curves.easeOutBack,
              start: _x,
              top: 0,
              bottom: 0,
              child: Container(
                width: knob,
                decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                child: Icon(_done ? Icons.check_rounded : Icons.arrow_forward_rounded, color: QzColors.brand600),
              ),
            ),
          ]),
        ),
      );
    });
  }
}

/// 4-digit PIN from the customer. Wrong entries shake and use one of 5 attempts.
class _PinEntry extends StatefulWidget {
  const _PinEntry({required this.job});
  final DeliveryJob job;
  @override
  State<_PinEntry> createState() => _PinEntryState();
}

class _PinEntryState extends State<_PinEntry> with SingleTickerProviderStateMixin {
  final _ctl = TextEditingController();
  final _focus = FocusNode();
  late final _shake = AnimationController(vsync: this, duration: const Duration(milliseconds: 420));
  bool _wrong = false;
  bool _cashOk = false;

  @override
  void dispose() {
    _ctl.dispose();
    _focus.dispose();
    _shake.dispose();
    super.dispose();
  }

  void _submit() {
    if (rider.tryPin(_ctl.text)) {
      Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => DoneScreen(job: widget.job)));
      rider.complete();
    } else {
      HapticFeedback.heavyImpact();
      _shake.forward(from: 0);
      setState(() {
        _wrong = true;
        _ctl.clear();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final left = rider.pinAttemptsLeft;
    final locked = left == 0;
    return QzCard(
      child: Column(children: [
        Text(context.tr('r.pinTitle'), style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 4),
        Text(context.tr('r.pinBody'), textAlign: TextAlign.center, style: const TextStyle(color: QzColors.inkMuted, fontSize: 13)),
        const SizedBox(height: 16),
        AnimatedBuilder(
          animation: _shake,
          builder: (_, child) => Transform.translate(offset: Offset(math.sin(_shake.value * math.pi * 6) * 10 * (1 - _shake.value), 0), child: child),
          child: GestureDetector(
            onTap: locked ? null : () => _focus.requestFocus(),
            child: Directionality(
              textDirection: TextDirection.ltr,
              child: Stack(alignment: Alignment.center, children: [
                // Hidden field drives the boxes
                Opacity(
                  opacity: 0,
                  child: SizedBox(
                    width: 1,
                    child: TextField(
                      controller: _ctl,
                      focusNode: _focus,
                      enabled: !locked,
                      autofocus: true,
                      keyboardType: TextInputType.number,
                      maxLength: 4,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      onChanged: (_) => setState(() => _wrong = false),
                    ),
                  ),
                ),
                Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  for (var i = 0; i < 4; i++)
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      width: 56,
                      height: 64,
                      margin: const EdgeInsets.symmetric(horizontal: 5),
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: locked ? QzColors.surface100 : QzColors.surface0,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          width: 2,
                          color: _wrong ? QzColors.danger600 : (i == _ctl.text.length && !locked ? QzColors.brand600 : QzColors.border),
                        ),
                      ),
                      child: Text(i < _ctl.text.length ? _ctl.text[i] : '', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w900)),
                    ),
                ]),
              ]),
            ),
          ),
        ),
        const SizedBox(height: 12),
        if (locked)
          Text(context.tr('r.pinLocked'), textAlign: TextAlign.center, style: const TextStyle(color: QzColors.danger600, fontWeight: FontWeight.w800))
        else
          Text(
            _wrong ? context.tr('r.pinWrong', {'n': '$left'}) : context.tr('r.pinLeft', {'n': '$left'}),
            style: TextStyle(color: _wrong ? QzColors.danger600 : QzColors.inkMuted, fontWeight: FontWeight.w700),
          ),
        const SizedBox(height: 4),
        Text(context.tr('r.demoPin', {'pin': widget.job.pin}), style: const TextStyle(color: QzColors.borderStrong, fontSize: 12)),
        const SizedBox(height: 12),
        CheckboxListTile(
          value: _cashOk,
          onChanged: locked ? null : (v) => setState(() => _cashOk = v ?? false),
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
          title: Text(context.tr('r.cashCollected', {'amount': formatPkr(context, widget.job.cashToCollect)}), style: const TextStyle(fontWeight: FontWeight.w700)),
        ),
        const SizedBox(height: 6),
        GradientButton(
          label: context.tr('r.confirmDelivery'),
          icon: Icons.verified_rounded,
          onPressed: !locked && _cashOk && _ctl.text.length == 4 ? _submit : null,
        ),
      ]),
    );
  }
}

class DoneScreen extends StatefulWidget {
  const DoneScreen({super.key, required this.job});
  final DeliveryJob job;
  @override
  State<DoneScreen> createState() => _DoneScreenState();
}

class _DoneScreenState extends State<DoneScreen> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1000))..forward();
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: QzColors.brandGradient),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(children: [
              const Spacer(),
              ScaleTransition(
                scale: CurvedAnimation(parent: _c, curve: Curves.elasticOut),
                child: Container(
                  width: 120,
                  height: 120,
                  decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                  child: const Icon(Icons.check_rounded, color: QzColors.success600, size: 72),
                ),
              ),
              const SizedBox(height: 24),
              Text(context.tr('r.doneTitle'), style: const TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w900)),
              const SizedBox(height: 8),
              Text(widget.job.orderCode, style: const TextStyle(color: Colors.white70)),
              const SizedBox(height: 24),
              Row(children: [
                _DoneStat(label: context.tr('r.earned'), value: formatPkr(context, widget.job.payout)),
                const SizedBox(width: 12),
                _DoneStat(label: context.tr('r.cashCollectedShort'), value: formatPkr(context, widget.job.cashToCollect)),
              ]),
              const Spacer(),
              GradientButton(
                label: context.tr('r.backOnline'),
                gradient: QzColors.saffronGradient,
                foreground: QzColors.navy900,
                onPressed: () => Navigator.pop(context),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

class _DoneStat extends StatelessWidget {
  const _DoneStat({required this.label, required this.value});
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => Expanded(
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(18)),
          child: Column(children: [
            Text(value, style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900)),
            Text(label, style: const TextStyle(color: Colors.white70)),
          ]),
        ),
      );
}
