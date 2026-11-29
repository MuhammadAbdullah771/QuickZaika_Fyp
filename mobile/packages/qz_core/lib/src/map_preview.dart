import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'theme.dart';

/// Stylised city map with a route from restaurant to customer and the rider's
/// position at [progress] (0 → 1). A stand-in for flutter_map + OSM tiles, which
/// come with the backend phase; it needs no network or API key.
class MapPreview extends StatelessWidget {
  const MapPreview({super.key, this.progress = 0.4, this.showRider = true, this.height = 220, this.radius = QzRadius.lg});
  final double progress;
  final bool showRider;
  final double height;
  final double radius;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: SizedBox(
        height: height,
        width: double.infinity,
        child: TweenAnimationBuilder<double>(
          tween: Tween(end: progress.clamp(0, 1)),
          duration: const Duration(milliseconds: 900),
          curve: Curves.easeInOutCubic,
          builder: (_, p, _) => CustomPaint(painter: _MapPainter(p, showRider)),
        ),
      ),
    );
  }
}

class _MapPainter extends CustomPainter {
  _MapPainter(this.p, this.showRider);
  final double p;
  final bool showRider;

  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRect(Offset.zero & s, Paint()..color = const Color(0xFFEFF3F9));

    // City blocks
    final block = Paint()..color = const Color(0xFFE2E8F2);
    final park = Paint()..color = const Color(0xFFD5EEDC);
    final rnd = math.Random(7);
    for (var x = -20.0; x < s.width; x += 74) {
      for (var y = -10.0; y < s.height; y += 62) {
        final r = RRect.fromRectAndRadius(Rect.fromLTWH(x + 8, y + 8, 58, 46), const Radius.circular(8));
        canvas.drawRRect(r, rnd.nextDouble() > 0.86 ? park : block);
      }
    }
    // Water edge
    final water = Path()
      ..moveTo(s.width * 0.72, s.height)
      ..quadraticBezierTo(s.width * 0.85, s.height * 0.7, s.width, s.height * 0.62)
      ..lineTo(s.width, s.height)
      ..close();
    canvas.drawPath(water, Paint()..color = const Color(0xFFCFE2FF));

    // Main roads
    final road = Paint()
      ..color = Colors.white
      ..strokeWidth = 9
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(Offset(0, s.height * 0.32), Offset(s.width, s.height * 0.22), road);
    canvas.drawLine(Offset(s.width * 0.3, 0), Offset(s.width * 0.42, s.height), road);
    canvas.drawLine(Offset(0, s.height * 0.78), Offset(s.width, s.height * 0.86), road);

    // Route
    final route = Path()
      ..moveTo(s.width * 0.14, s.height * 0.72)
      ..cubicTo(s.width * 0.3, s.height * 0.2, s.width * 0.6, s.height * 0.75, s.width * 0.84, s.height * 0.28);
    final metric = route.computeMetrics().first;
    canvas.drawPath(
      route,
      Paint()
        ..color = QzColors.brand600.withValues(alpha: 0.18)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 12
        ..strokeCap = StrokeCap.round,
    );
    canvas.drawPath(
      metric.extractPath(0, metric.length * p),
      Paint()
        ..color = QzColors.brand600
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..strokeCap = StrokeCap.round,
    );
    // Dashes for the remaining part
    final dash = Paint()
      ..color = QzColors.brand600.withValues(alpha: 0.7)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round;
    for (var d = metric.length * p + 6; d < metric.length - 4; d += 14) {
      canvas.drawPath(metric.extractPath(d, math.min(d + 6, metric.length)), dash);
    }

    final start = metric.getTangentForOffset(0)!.position;
    final end = metric.getTangentForOffset(metric.length)!.position;
    _pin(canvas, start, QzColors.saffron500, Icons.storefront_rounded);
    _pin(canvas, end, QzColors.navy900, Icons.home_rounded);

    if (showRider) {
      final at = metric.getTangentForOffset(metric.length * p)!.position;
      canvas.drawCircle(at, 22, Paint()..color = QzColors.brand600.withValues(alpha: 0.18));
      canvas.drawCircle(at, 15, Paint()..color = Colors.white);
      canvas.drawCircle(at, 12, Paint()..color = QzColors.brand600);
      _icon(canvas, at, Icons.two_wheeler_rounded, 15, Colors.white);
    }
  }

  void _pin(Canvas c, Offset at, Color color, IconData icon) {
    c.drawCircle(at + const Offset(0, 3), 17, Paint()
      ..color = Colors.black.withValues(alpha: 0.15)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4));
    c.drawCircle(at, 17, Paint()..color = Colors.white);
    c.drawCircle(at, 14, Paint()..color = color);
    _icon(c, at, icon, 16, Colors.white);
  }

  void _icon(Canvas c, Offset at, IconData icon, double size, Color color) {
    final tp = TextPainter(
      text: TextSpan(text: String.fromCharCode(icon.codePoint), style: TextStyle(fontSize: size, fontFamily: icon.fontFamily, package: icon.fontPackage, color: color)),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(c, at - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(_MapPainter old) => old.p != p || old.showRider != showRider;
}
