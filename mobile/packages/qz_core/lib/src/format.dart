import 'package:flutter/widgets.dart';

import 'l10n.dart';

/// "Rs 1,250" (English) / "1,250 روپے" (Urdu). Amounts are whole rupees, as in the SRS.
String formatPkr(BuildContext context, num amount) {
  final n = _group(amount.round());
  return context.isUrdu ? '$n روپے' : 'Rs $n';
}

String _group(int n) {
  final s = n.abs().toString();
  final b = StringBuffer(n < 0 ? '-' : '');
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) b.write(',');
    b.write(s[i]);
  }
  return b.toString();
}

String formatKm(BuildContext context, double km) => context.isUrdu ? '${km.toStringAsFixed(1)} کلومیٹر' : '${km.toStringAsFixed(1)} km';

String formatMinutes(BuildContext context, int min) => context.tr('common.minutes', {'n': '$min'});

/// "12:45 PM" style time from a DateTime.
String formatClock(BuildContext context, DateTime t) {
  final h = t.hour % 12 == 0 ? 12 : t.hour % 12;
  final m = t.minute.toString().padLeft(2, '0');
  final pm = t.hour >= 12;
  return context.isUrdu ? '$h:$m ${pm ? 'شام' : 'صبح'}' : '$h:$m ${pm ? 'PM' : 'AM'}';
}

String formatDate(BuildContext context, DateTime t) {
  const en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ur = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  return '${t.day} ${(context.isUrdu ? ur : en)[t.month - 1]} · ${formatClock(context, t)}';
}
