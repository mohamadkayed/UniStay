import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/app_chip.dart';
import '../../../core/widgets/app_dropdown.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../models/search_filters.dart';
import '../../../providers/profile_provider.dart';
import '../../../services/profile_service.dart';

// Campus & budget: the housing preferences (PUT /users/me/preferences)
class CampusBudgetScreen extends StatefulWidget {
  const CampusBudgetScreen({super.key});

  @override
  State<CampusBudgetScreen> createState() => _CampusBudgetScreenState();
}

class _CampusBudgetScreenState extends State<CampusBudgetScreen> {
  final ProfileService _service = ProfileService();
  late final TextEditingController _budgetController;
  Set<String> _roomTypes = {};
  Set<String> _cities = {};
  Set<String> _amenities = {};
  String? _transportMode;
  Map<String, String> _errors = {};
  String? _errorMessage;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    final preferences = context.read<ProfileProvider>().preferences;
    Set<String> toSet(dynamic list) => ((list as List?) ?? []).map((item) => item.toString()).toSet();
    _budgetController = TextEditingController(text: preferences['maxBudget']?.toString() ?? '');
    _roomTypes = toSet(preferences['roomTypes']);
    _cities = toSet(preferences['cities']);
    _amenities = toSet(preferences['amenities']);
    _transportMode = preferences['transportMode']?.toString();
  }

  @override
  void dispose() {
    _budgetController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final budget = double.tryParse(_budgetController.text.trim());
    setState(() => _errorMessage = null);
    if (budget == null || budget <= 0 || _transportMode == null) {
      setState(() => _errors = {
            if (budget == null || budget <= 0) 'maxBudget': 'Enter a budget above 0',
            if (_transportMode == null) 'transportMode': 'Choose how you get to campus',
          });
      return;
    }
    setState(() {
      _errors = {};
      _isSaving = true;
    });
    try {
      final profile = await _service.updatePreferences({
        'maxBudget': budget,
        'roomTypes': _roomTypes.toList(),
        'cities': _cities.toList(),
        'amenities': _amenities.toList(),
        'transportMode': _transportMode,
      });
      if (!mounted) return;
      context.read<ProfileProvider>().setProfile(profile);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Preferences saved.')));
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

  void _toggle(Set<String> set, String value) {
    setState(() => set.contains(value) ? set.remove(value) : set.add(value));
  }

  Widget _chips(Map<String, String> options, Set<String> selected) {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final option in options.entries)
          AppChip(text: option.value, isSelected: selected.contains(option.key), onTap: () => _toggle(selected, option.key)),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Campus & budget')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 16)],
          AppTextField(
            label: 'Max monthly budget',
            controller: _budgetController,
            prefixText: '\$',
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            errorText: _errors['maxBudget'],
          ),
          const SizedBox(height: 20),
          Text('Room types', style: AppText.caption),
          const SizedBox(height: 8),
          _chips(ProfileOptions.roomTypes, _roomTypes),
          const SizedBox(height: 20),
          Text('Cities', style: AppText.caption),
          const SizedBox(height: 8),
          _chips({for (final city in ProfileOptions.cities) city: city}, _cities),
          const SizedBox(height: 20),
          Text('Amenities', style: AppText.caption),
          const SizedBox(height: 8),
          _chips({for (final amenity in FilterOptions.amenities.entries) amenity.key: amenity.value.$1}, _amenities),
          const SizedBox(height: 20),
          AppDropdown(
            label: 'How do you get to campus?',
            value: _transportMode,
            items: ProfileOptions.transportModes,
            errorText: _errors['transportMode'],
            onChanged: (value) => setState(() => _transportMode = value),
          ),
          const SizedBox(height: 24),
          PrimaryButton(text: 'Save', isLoading: _isSaving, onPressed: _save),
        ],
      ),
    );
  }
}
