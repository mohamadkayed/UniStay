import 'listing_draft.dart';

// The checks of each step. They return { field: message }. An empty map means the step is fine.
// The rules are the same as the server's (title 5-120, description 50-3000...).
extension DraftChecks on ListingDraft {
  static const minPhotos = 4;

  Map<String, String> checkDetails() {
    final titleLength = title.text.trim().length;
    final descriptionLength = description.text.trim().length;
    return {
      if (titleLength < 5 || titleLength > 120) 'title': 'Write a title of 5 to 120 characters',
      if (propertyType == null) 'propertyType': 'Choose the property type',
      if (genderPolicy == null) 'genderPolicy': 'Choose who can live here',
      if (city == null) 'city': 'Choose the area',
      if (universityId == null) 'university': 'Choose the nearest university',
      if (descriptionLength < 50) 'description': 'Write at least 50 characters ($descriptionLength so far)',
      if (descriptionLength > 3000) 'description': 'Write at most 3000 characters',
    };
  }

  Map<String, String> checkCosts() {
    final rentValue = ListingDraft.parseMoney(rent.text);
    final depositValue = ListingDraft.parseMoney(deposit.text);
    final errors = <String, String>{
      if (rentValue == null || rentValue <= 0) 'rent': 'Enter a rent above 0',
      if (depositValue == null || depositValue < 0) 'deposit': 'Enter a deposit (0 if none)',
      if (minLease == null) 'minLeaseMonths': 'Choose the minimum lease',
    };
    for (final name in ListingDraft.fixedCosts.keys) {
      final amount = ListingDraft.parseMoney(costAmounts[name]!.text);
      if (isIncluded[name] == false && (amount == null || amount < 0)) errors['cost_$name'] = 'Enter an amount';
    }
    for (var index = 0; index < customCosts.length; index++) {
      final amount = ListingDraft.parseMoney(customCosts[index].amount.text);
      if (customCosts[index].name.text.trim().isEmpty) errors['custom_name_$index'] = 'Name this cost';
      if (amount == null || amount < 0) errors['custom_amount_$index'] = 'Enter an amount';
    }
    return errors;
  }

  Map<String, String> checkRoom() {
    return {
      if (roomType == null) 'roomType': 'Choose the room type',
      if (bathroom == null) 'bathroom': 'Choose the bathroom',
    };
  }

  Map<String, String> checkPhotos() {
    return {if (photoUrls.length < minPhotos) 'photos': 'Add at least $minPhotos photos (you have ${photoUrls.length})'};
  }

  Map<String, String> checkProof() {
    return {if (proofName == null) 'proof': 'Upload a photo of the deed or lease'};
  }

  Map<String, String> checkLocation() {
    return {if (street.text.trim().length < 3) 'address': 'Enter the street'};
  }

  Map<String, String> checkStep(int step) {
    switch (step) {
      case 0:
        return checkDetails();
      case 1:
        return checkCosts();
      case 2:
        return checkRoom();
      case 4:
        return {...checkPhotos(), ...checkProof()};
      case 5:
        return checkLocation();
      default:
        return {};
    }
  }
}
