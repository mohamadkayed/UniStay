// The fixed lists of the profile forms. The keys are the values the server accepts
// (same lists as client/src/utils/constants.js).
class ProfileOptions {
  static const years = {'1': 'Year 1', '2': 'Year 2', '3': 'Year 3', '4': 'Year 4', '5': 'Year 5+'};
  static const genders = {'male': 'Male', 'female': 'Female'};

  static const roomTypes = {'single': 'Single', 'shared': 'Shared', 'Studio': 'Studio'};
  static const cities = ['Beirut', 'Hadath', 'Jbeil', 'Tripoli', 'Saida', 'Zahle'];

  // The owner's listing form
  static const propertyTypes = {'dorm': 'Dorm', 'apartment': 'Apartment', 'studio': 'Studio'};
  static const policies = {'boys': 'Boys only', 'girls': 'Girls only'};
  static const bathrooms = {'private': 'Private', 'shared': 'Shared'};
  static const minLeases = {'1': '1 month', '3': '3 months', '6': '6 months', '9': '9 months', '12': '12 months'};
  static const houseRules = ['No smoking', 'No pets', 'No parties', 'Quiet hours after 10 pm', 'Visitors until 9 pm', 'No overnight guests'];
  static const transportModes = {
    'walk': 'Walking',
    'service': 'Shared taxi (service)',
    'van': 'Bus or van',
    'car': 'Car',
  };

  static const sleepSchedules = {'early_bird': 'Early bird', 'night_owl': 'Night owl', 'flexible': 'Flexible'};
  static const studyHabits = {
    'quiet_room': 'Quiet, in my room',
    'with_music': 'With music on',
    'library': 'Mostly at the library',
    'group': 'In groups',
  };
}
