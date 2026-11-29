import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:qz_core/qz_core.dart';

import 'screens/splash.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(statusBarColor: Colors.transparent, statusBarIconBrightness: Brightness.dark));
  runApp(const CustomerApp());
}

class CustomerApp extends StatelessWidget {
  const CustomerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<Locale>(
      valueListenable: LocaleController.instance,
      builder: (_, locale, _) => MaterialApp(
        title: 'Quick Zaika',
        debugShowCheckedModeBanner: false,
        theme: qzTheme(),
        locale: locale,
        supportedLocales: qzSupportedLocales,
        localizationsDelegates: qzLocalizationDelegates,
        home: const SplashScreen(),
      ),
    );
  }
}
