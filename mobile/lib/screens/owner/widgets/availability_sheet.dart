import 'package:flutter/material.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../core/widgets/sheet_handle.dart';
import '../../../models/listing.dart';
import '../../../services/owner_service.dart';

// "Are your rooms still free?" Sends the answer to the server. Returns true when it was saved.
Future<bool> showAvailabilitySheet(BuildContext context, Listing listing) async {
  final saved = await showModalBottomSheet<bool>(
    context: context,
    isScrollControlled: true,
    builder: (context) => _AvailabilitySheet(listing: listing),
  );
  return saved == true;
}

class _AvailabilitySheet extends StatefulWidget {
  final Listing listing;
  const _AvailabilitySheet({required this.listing});

  @override
  State<_AvailabilitySheet> createState() => _AvailabilitySheetState();
}

class _AvailabilitySheetState extends State<_AvailabilitySheet> {
  final OwnerService _service = OwnerService();
  late int _rooms = widget.listing.availableRooms.clamp(0, widget.listing.capacity);
  String? _errorMessage;
  bool _isSaving = false;

  Future<void> _save() async {
    setState(() {
      _isSaving = true;
      _errorMessage = null;
    });
    try {
      await _service.confirmAvailability(widget.listing.id, isAvailable: _rooms > 0, availableRooms: _rooms);
      if (mounted) Navigator.of(context).pop(true);
      return;
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isSaving = false);
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Center(child: SheetHandle()),
            Text('Confirm availability', style: AppText.heading),
            const SizedBox(height: 4),
            Text(widget.listing.title, style: AppText.caption),
            const SizedBox(height: 20),
            Row(
              children: [
                Expanded(child: Text('Rooms still free (0 = full)', style: AppText.body)),
                IconButton.outlined(
                  onPressed: _rooms > 0 ? () => setState(() => _rooms--) : null,
                  icon: const Icon(Icons.remove),
                  tooltip: 'Fewer rooms',
                ),
                SizedBox(width: 36, child: Text('$_rooms', textAlign: TextAlign.center, style: AppText.heading)),
                IconButton.outlined(
                  onPressed: _rooms < widget.listing.capacity ? () => setState(() => _rooms++) : null,
                  icon: const Icon(Icons.add),
                  tooltip: 'More rooms',
                ),
              ],
            ),
            const SizedBox(height: 20),
            if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 12)],
            PrimaryButton(text: 'Confirm', isLoading: _isSaving, onPressed: _save),
          ],
        ),
      ),
    );
  }
}
