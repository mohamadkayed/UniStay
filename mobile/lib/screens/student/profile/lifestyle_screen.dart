import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/app_dropdown.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../core/widgets/star_rating.dart';
import '../../../providers/profile_provider.dart';
import '../../../services/profile_service.dart';

// Lifestyle: the roommate profile (PUT /users/me/roommate-profile)
class LifestyleScreen extends StatefulWidget {
  const LifestyleScreen({super.key});

  @override
  State<LifestyleScreen> createState() => _LifestyleScreenState();
}

class _LifestyleScreenState extends State<LifestyleScreen> {
  final ProfileService _service = ProfileService();
  late final TextEditingController _budgetController;
  late final TextEditingController _bioController;
  bool _isLooking = false;
  bool _smoking = false;
  bool _guests = false;
  String? _moveInDate; // yyyy-MM-dd, as the server wants it
  String? _sleepSchedule;
  String? _studyHabits;
  int _cleanliness = 0;
  Map<String, String> _errors = {};
  String? _errorMessage;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    final roommate = Map<String, dynamic>.from((context.read<ProfileProvider>().profile['roommateProfile'] as Map?) ?? {});
    _budgetController = TextEditingController(text: roommate['budget']?.toString() ?? '');
    _bioController = TextEditingController(text: roommate['bio']?.toString() ?? '');
    _isLooking = roommate['lookingForRoommate'] == true;
    _smoking = roommate['smoking'] == true;
    _guests = roommate['guests'] == true;
    final date = roommate['moveInDate']?.toString() ?? '';
    _moveInDate = date.isEmpty ? null : date;
    _sleepSchedule = roommate['sleepSchedule']?.toString();
    _studyHabits = roommate['studyHabits']?.toString();
    _cleanliness = (roommate['cleanliness'] ?? 0).toInt();
  }

  @override
  void dispose() {
    _budgetController.dispose();
    _bioController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final today = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: DateTime.tryParse(_moveInDate ?? '') ?? today,
      firstDate: today,
      lastDate: today.add(const Duration(days: 730)),
    );
    if (picked != null) setState(() => _moveInDate = DateFormat('yyyy-MM-dd').format(picked));
  }

  // With the switch on, every answer is needed (same rule as the server)
  Map<String, String> _check() {
    if (!_isLooking) return {};
    final budget = double.tryParse(_budgetController.text.trim());
    return {
      if (budget == null || budget <= 0) 'budget': 'Enter a budget above 0',
      if (_moveInDate == null) 'moveInDate': 'Choose a move-in date',
      if (_sleepSchedule == null) 'sleepSchedule': 'Choose your sleep schedule',
      if (_cleanliness == 0) 'cleanliness': 'Rate your cleanliness',
      if (_studyHabits == null) 'studyHabits': 'Choose your study habits',
    };
  }

  Future<void> _save() async {
    final errors = _check();
    setState(() {
      _errors = errors;
      _errorMessage = null;
    });
    if (errors.isNotEmpty) return;

    setState(() => _isSaving = true);
    try {
      final profile = await _service.updateRoommateProfile({
        'lookingForRoommate': _isLooking,
        'budget': double.tryParse(_budgetController.text.trim()),
        'moveInDate': _moveInDate,
        'sleepSchedule': _sleepSchedule,
        'cleanliness': _cleanliness == 0 ? null : _cleanliness,
        'smoking': _smoking,
        'guests': _guests,
        'studyHabits': _studyHabits,
        'bio': _bioController.text.trim(),
      });
      if (!mounted) return;
      context.read<ProfileProvider>().setProfile(profile);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Lifestyle saved.')));
      context.pop();
      return;
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _errorMessage = error.message;
          _errors = error.fieldErrors;
        });
      }
    }
    if (mounted) setState(() => _isSaving = false);
  }

  Widget _error(String key) {
    return _errors[key] == null ? const SizedBox.shrink() : Text(_errors[key]!, style: AppText.caption.copyWith(color: AppColors.redText));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Lifestyle')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 16)],
          SwitchListTile(
            value: _isLooking,
            onChanged: (value) => setState(() => _isLooking = value),
            activeThumbColor: AppColors.ink,
            contentPadding: EdgeInsets.zero,
            title: Text('I am looking for a roommate', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
          ),
          if (_isLooking) ...[
            const SizedBox(height: 8),
            AppTextField(
              label: 'Roommate budget (per month)',
              controller: _budgetController,
              prefixText: '\$',
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              errorText: _errors['budget'],
            ),
            const SizedBox(height: 16),
            Text('Move-in date', style: AppText.caption.copyWith(color: AppColors.ink)),
            const SizedBox(height: 6),
            OutlinedButton.icon(
              onPressed: _pickDate,
              icon: const Icon(Icons.calendar_today_outlined, size: 18),
              label: Text(_moveInDate ?? 'Choose a date'),
              style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(50), alignment: Alignment.centerLeft, foregroundColor: AppColors.ink),
            ),
            _error('moveInDate'),
            const SizedBox(height: 16),
            AppDropdown(
              label: 'Sleep schedule',
              value: _sleepSchedule,
              items: ProfileOptions.sleepSchedules,
              errorText: _errors['sleepSchedule'],
              onChanged: (value) => setState(() => _sleepSchedule = value),
            ),
            const SizedBox(height: 16),
            Text('How clean are you?', style: AppText.caption.copyWith(color: AppColors.ink)),
            StarRating(value: _cleanliness, size: 30, onChanged: (stars) => setState(() => _cleanliness = stars)),
            _error('cleanliness'),
            const SizedBox(height: 16),
            AppDropdown(
              label: 'How do you study?',
              value: _studyHabits,
              items: ProfileOptions.studyHabits,
              errorText: _errors['studyHabits'],
              onChanged: (value) => setState(() => _studyHabits = value),
            ),
          ],
          SwitchListTile(
            value: _smoking,
            onChanged: (value) => setState(() => _smoking = value),
            activeThumbColor: AppColors.ink,
            contentPadding: EdgeInsets.zero,
            title: Text('I smoke', style: AppText.body),
          ),
          SwitchListTile(
            value: _guests,
            onChanged: (value) => setState(() => _guests = value),
            activeThumbColor: AppColors.ink,
            contentPadding: EdgeInsets.zero,
            title: Text('I often have guests', style: AppText.body),
          ),
          const SizedBox(height: 8),
          AppTextField(label: 'About me', controller: _bioController, hint: 'A few words for your future roommate', maxLines: 3, errorText: _errors['bio']),
          const SizedBox(height: 24),
          PrimaryButton(text: 'Save', isLoading: _isSaving, onPressed: _save),
        ],
      ),
    );
  }
}
