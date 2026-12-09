/// Shared building blocks for the Quick Zaika customer and rider apps.
///
/// Design-phase build: every screen runs on mock data in [MockApi]. When the
/// backend lands, swap [MockApi] for a Dio client with the same method shapes.
library;

export 'src/theme.dart';
export 'src/l10n.dart';
export 'src/format.dart';
export 'src/models.dart';
export 'src/mock_data.dart';
export 'src/widgets.dart';
export 'src/map_preview.dart';
export 'src/feedback_sheet.dart';
