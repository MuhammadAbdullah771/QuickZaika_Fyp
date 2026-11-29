import 'package:flutter/material.dart';
import 'package:qz_core/qz_core.dart';

import '../state.dart';

/// Rate the restaurant and the rider separately (SRS: one review per delivered order).
class ReviewScreen extends StatefulWidget {
  const ReviewScreen({super.key, required this.order});
  final Order order;
  @override
  State<ReviewScreen> createState() => _ReviewScreenState();
}

class _ReviewScreenState extends State<ReviewScreen> {
  int _food = 0;
  int _rider = 0;
  final _tags = <String>{};
  static const _tagKeys = ['tasty', 'hot', 'packing', 'portion', 'polite', 'onTime'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(context.tr('review.title'))),
      body: ListView(padding: const EdgeInsets.all(20), children: [
        FadeSlideIn(
          child: QzCard(
            child: Column(children: [
              QzImage(widget.order.restaurant.cover, height: 120, width: double.infinity, radius: 14),
              const SizedBox(height: 14),
              Text(context.tr('review.food', {'name': widget.order.restaurant.name.of(context)}), textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 10),
              _Stars(value: _food, onChanged: (v) => setState(() => _food = v)),
            ]),
          ),
        ),
        const SizedBox(height: 14),
        if (widget.order.riderName != null)
          FadeSlideIn(
            delay: const Duration(milliseconds: 80),
            child: QzCard(
              child: Column(children: [
                const CircleAvatar(radius: 28, backgroundColor: QzColors.brand50, child: Icon(Icons.sports_motorsports_rounded, color: QzColors.brand600, size: 30)),
                const SizedBox(height: 10),
                Text(context.tr('review.rider', {'name': widget.order.riderName!}), style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 10),
                _Stars(value: _rider, onChanged: (v) => setState(() => _rider = v)),
              ]),
            ),
          ),
        const SizedBox(height: 18),
        Text(context.tr('review.liked'), style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 10),
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (final t in _tagKeys)
            FilterChip(
              label: Text(context.tr('review.tag.$t')),
              selected: _tags.contains(t),
              selectedColor: QzColors.brand50,
              checkmarkColor: QzColors.brand600,
              onSelected: (v) => setState(() => v ? _tags.add(t) : _tags.remove(t)),
            ),
        ]),
        const SizedBox(height: 18),
        TextField(maxLines: 4, decoration: InputDecoration(hintText: context.tr('review.commentHint'))),
      ]),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
          child: GradientButton(
            label: context.tr('review.submit'),
            onPressed: _food == 0
                ? null
                : () {
                    app.markReviewed(widget.order);
                    Navigator.pop(context);
                    showQzSnack(context, context.tr('review.thanks'), icon: Icons.favorite_rounded);
                  },
          ),
        ),
      ),
    );
  }
}

class _Stars extends StatelessWidget {
  const _Stars({required this.value, required this.onChanged});
  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.ltr,
      child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
        for (var i = 1; i <= 5; i++)
          Pressable(
            haptic: true,
            onTap: () => onChanged(i),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: AnimatedScale(
                scale: i <= value ? 1.15 : 1,
                duration: const Duration(milliseconds: 250),
                curve: Curves.easeOutBack,
                child: Icon(i <= value ? Icons.star_rounded : Icons.star_outline_rounded, size: 42, color: i <= value ? QzColors.saffron500 : QzColors.borderStrong),
              ),
            ),
          ),
      ]),
    );
  }
}
