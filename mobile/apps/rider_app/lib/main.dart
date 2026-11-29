import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:qz_core/qz_core.dart';

import 'screens/auth.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(statusBarColor: Colors.transparent));
  runApp(const RiderApp());
}

class RiderApp extends StatelessWidget {
  const RiderApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<Locale>(
      valueListenable: LocaleController.instance,
      builder: (_, locale, _) => MaterialApp(
        title: 'Quick Zaika Rider',
        debugShowCheckedModeBanner: false,
        theme: qzTheme(),
        locale: locale,
        supportedLocales: qzSupportedLocales,
        localizationsDelegates: qzLocalizationDelegates,
        home: const RiderSplash(),
      ),
    );
  }
}
