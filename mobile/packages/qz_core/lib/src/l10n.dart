import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'strings.dart';

/// App-wide language switch. English is the default; Urdu flips the layout to RTL
/// through [MaterialApp.locale] and the global localization delegates.
class LocaleController extends ValueNotifier<Locale> {
  LocaleController() : super(const Locale('en'));
  static final instance = LocaleController();

  bool get isUrdu => value.languageCode == 'ur';
  void toggle() => value = isUrdu ? const Locale('en') : const Locale('ur');
  void set(String code) => value = Locale(code);
}

const qzSupportedLocales = [Locale('en'), Locale('ur')];
const qzLocalizationDelegates = <LocalizationsDelegate<dynamic>>[
  GlobalMaterialLocalizations.delegate,
  GlobalWidgetsLocalizations.delegate,
  GlobalCupertinoLocalizations.delegate,
];

extension QzL10n on BuildContext {
  /// Reading the locale here makes the calling widget rebuild when the language changes.
  bool get isUrdu => Localizations.localeOf(this).languageCode == 'ur';

  /// Looks up [key] in the current language, falling back to English, then to the key itself.
  /// `{name}` placeholders are filled from [args].
  String tr(String key, [Map<String, String> args = const {}]) {
    var s = (isUrdu ? qzUr[key] : null) ?? qzEn[key] ?? key;
    args.forEach((k, v) => s = s.replaceAll('{$k}', v));
    return s;
  }
}
