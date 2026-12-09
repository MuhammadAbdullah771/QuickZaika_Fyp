import 'package:flutter/material.dart';

import 'l10n.dart';
import 'theme.dart';
import 'widgets.dart';

/// Who is sending feedback. Matches the web app's FeedbackRole, so the backend can
/// take both on one endpoint (POST /api/feedback).
enum FeedbackRole { customer, rider }

/// One piece of feedback. Design phase: kept in memory ([FeedbackOutbox]); the backend
/// phase posts it to the API and the admin panel's Feedback page lists it.
class FeedbackEntry {
  FeedbackEntry({required this.role, required this.rating, required this.category, required this.message, required this.source}) : createdAt = DateTime.now();
  final FeedbackRole role;
  final int rating;
  final String category; // problem | idea | design | other
  final String message;
  final String source;
  final DateTime createdAt;
}

class FeedbackOutbox {
  static final List<FeedbackEntry> sent = [];
}

const _categories = <(String, IconData)>[
  ('problem', Icons.report_problem_outlined),
  ('idea', Icons.lightbulb_outline_rounded),
  ('design', Icons.palette_outlined),
  ('other', Icons.auto_awesome_outlined),
];

/// Bottom sheet for sending feedback to the Quick Zaika team.
Future<void> showFeedbackSheet(BuildContext context, {required FeedbackRole role, String source = ''}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    backgroundColor: QzColors.surface0,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(QzRadius.xl))),
    builder: (_) => _FeedbackSheet(role: role, source: source),
  );
}

class _FeedbackSheet extends StatefulWidget {
  const _FeedbackSheet({required this.role, required this.source});
  final FeedbackRole role;
  final String source;

  @override
  State<_FeedbackSheet> createState() => _FeedbackSheetState();
}

class _FeedbackSheetState extends State<_FeedbackSheet> {
  int _rating = 0;
  String _category = 'problem';
  final _message = TextEditingController();
  String? _error;

  @override
  void dispose() {
    _message.dispose();
    super.dispose();
  }

  void _send() {
    if (_rating == 0) return setState(() => _error = context.tr('fb.errRating'));
    if (_message.text.trim().length < 5) return setState(() => _error = context.tr('fb.errMessage'));
    FeedbackOutbox.sent.add(FeedbackEntry(role: widget.role, rating: _rating, category: _category, message: _message.text.trim(), source: widget.source));
    showQzSnack(context, context.tr('fb.thanks'), icon: Icons.favorite_rounded);
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final roleKey = widget.role.name;
    return Padding(
      padding: EdgeInsets.fromLTRB(20, 0, 20, 20 + MediaQuery.viewInsetsOf(context).bottom),
      child: SingleChildScrollView(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
          Text(context.tr('fb.title'), style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w900)),
          const SizedBox(height: 4),
          Text(context.tr('fb.lead.$roleKey'), style: const TextStyle(color: QzColors.inkMuted, height: 1.35)),
          const SizedBox(height: 18),
          Text(context.tr('fb.rating'), style: const TextStyle(fontWeight: FontWeight.w800)),
          const SizedBox(height: 4),
          Row(children: [
            for (var n = 1; n <= 5; n++)
              IconButton(
                tooltip: '$n',
                onPressed: () => setState(() {
                  _rating = n;
                  _error = null;
                }),
                icon: Icon(n <= _rating ? Icons.star_rounded : Icons.star_outline_rounded, size: 34, color: n <= _rating ? QzColors.saffron500 : QzColors.borderStrong),
              ),
          ]),
          const SizedBox(height: 10),
          Text(context.tr('fb.category'), style: const TextStyle(fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final (id, icon) in _categories)
              ChoiceChip(
                avatar: Icon(icon, size: 18, color: _category == id ? QzColors.brand600 : QzColors.inkMuted),
                label: Text(context.tr('fb.cat.$id')),
                selected: _category == id,
                showCheckmark: false,
                selectedColor: QzColors.brand50,
                side: BorderSide(color: _category == id ? QzColors.brand600 : QzColors.border),
                labelStyle: TextStyle(fontWeight: FontWeight.w700, color: _category == id ? QzColors.brand600 : QzColors.ink),
                onSelected: (_) => setState(() => _category = id),
              ),
          ]),
          const SizedBox(height: 16),
          TextField(
            controller: _message,
            minLines: 3,
            maxLines: 6,
            textCapitalization: TextCapitalization.sentences,
            onChanged: (_) => _error == null ? null : setState(() => _error = null),
            decoration: InputDecoration(labelText: context.tr('fb.message'), hintText: context.tr('fb.placeholder.$roleKey'), alignLabelWithHint: true),
          ),
          if (_error != null) ...[
            const SizedBox(height: 10),
            Text(_error!, style: const TextStyle(color: QzColors.danger600, fontWeight: FontWeight.w600)),
          ],
          const SizedBox(height: 18),
          GradientButton(label: context.tr('fb.send'), icon: Icons.send_rounded, onPressed: _send),
        ]),
      ),
    );
  }
}
