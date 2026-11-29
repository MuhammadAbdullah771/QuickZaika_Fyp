import 'package:flutter/material.dart';

/// Brand tokens, kept identical to the web app's CSS variables (src/styles/index.css).
abstract final class QzColors {
  static const brand50 = Color(0xFFEEF3FF);
  static const brand100 = Color(0xFFDCE6FF);
  static const brand600 = Color(0xFF2866FF);
  static const brand700 = Color(0xFF1E52E6);
  static const navy900 = Color(0xFF0B1B4D);
  static const saffron50 = Color(0xFFFFF4E3);
  static const saffron500 = Color(0xFFFF9F1C);
  static const saffron700 = Color(0xFFB45F00);
  static const surface0 = Color(0xFFFFFFFF);
  static const surface50 = Color(0xFFF6F8FC);
  static const surface100 = Color(0xFFEDF1F8);
  static const border = Color(0xFFDCE3EF);
  static const borderStrong = Color(0xFF8E9BB8);
  static const ink = Color(0xFF0B1B4D);
  static const inkMuted = Color(0xFF4F5D7A);
  static const success50 = Color(0xFFE8F7EE);
  static const success600 = Color(0xFF15803D);
  static const warning50 = Color(0xFFFEF3E2);
  static const warning600 = Color(0xFFB45309);
  static const danger50 = Color(0xFFFDECEC);
  static const danger600 = Color(0xFFDC2626);

  static const brandGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF3B7BFF), brand600, Color(0xFF1A47D6)],
  );
  static const saffronGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFFFB547), saffron500, Color(0xFFF08400)],
  );
  static const navyGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF16307A), navy900, Color(0xFF060F2E)],
  );
}

abstract final class QzRadius {
  static const sm = 8.0;
  static const md = 14.0;
  static const lg = 20.0;
  static const xl = 28.0;
}

abstract final class QzShadow {
  static List<BoxShadow> card = [
    BoxShadow(color: QzColors.navy900.withValues(alpha: 0.06), blurRadius: 18, offset: const Offset(0, 6)),
    BoxShadow(color: QzColors.navy900.withValues(alpha: 0.04), blurRadius: 3, offset: const Offset(0, 1)),
  ];
  static List<BoxShadow> glow = [
    BoxShadow(color: QzColors.brand600.withValues(alpha: 0.35), blurRadius: 22, offset: const Offset(0, 10)),
  ];
}

/// Material 3 theme built from the brand tokens.
ThemeData qzTheme({Color accent = QzColors.brand600}) {
  final scheme = ColorScheme.fromSeed(
    seedColor: accent,
    primary: accent,
    secondary: QzColors.saffron500,
    surface: QzColors.surface0,
    error: QzColors.danger600,
  ).copyWith(onSurface: QzColors.ink, onSurfaceVariant: QzColors.inkMuted, outline: QzColors.border);

  final base = ThemeData(useMaterial3: true, colorScheme: scheme, scaffoldBackgroundColor: QzColors.surface50);
  final text = base.textTheme.apply(bodyColor: QzColors.ink, displayColor: QzColors.ink);

  return base.copyWith(
    textTheme: text.copyWith(
      headlineMedium: text.headlineMedium?.copyWith(fontWeight: FontWeight.w800, letterSpacing: -0.5),
      headlineSmall: text.headlineSmall?.copyWith(fontWeight: FontWeight.w800, letterSpacing: -0.3),
      titleLarge: text.titleLarge?.copyWith(fontWeight: FontWeight.w800),
      titleMedium: text.titleMedium?.copyWith(fontWeight: FontWeight.w700),
      labelLarge: text.labelLarge?.copyWith(fontWeight: FontWeight.w700),
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: QzColors.surface50,
      surfaceTintColor: Colors.transparent,
      foregroundColor: QzColors.ink,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(color: QzColors.ink, fontSize: 19, fontWeight: FontWeight.w800),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: QzColors.surface0,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 15),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(QzRadius.md), borderSide: const BorderSide(color: QzColors.border)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(QzRadius.md), borderSide: const BorderSide(color: QzColors.border)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(QzRadius.md), borderSide: BorderSide(color: accent, width: 2)),
      hintStyle: const TextStyle(color: QzColors.inkMuted),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size.fromHeight(52),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(QzRadius.md)),
        textStyle: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size.fromHeight(52),
        foregroundColor: QzColors.ink,
        side: const BorderSide(color: QzColors.border, width: 1.4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(QzRadius.md)),
        textStyle: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
      ),
    ),
    chipTheme: base.chipTheme.copyWith(
      side: const BorderSide(color: QzColors.border),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
      labelStyle: const TextStyle(fontWeight: FontWeight.w600, color: QzColors.ink),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: QzColors.surface0,
      surfaceTintColor: Colors.transparent,
      showDragHandle: true,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(QzRadius.xl))),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: QzColors.navy900,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(QzRadius.md)),
    ),
    dividerTheme: const DividerThemeData(color: QzColors.border, space: 1),
    pageTransitionsTheme: const PageTransitionsTheme(builders: {
      TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
      TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
    }),
  );
}
