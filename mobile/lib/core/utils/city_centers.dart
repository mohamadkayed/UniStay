// The app has no map picker (out of scope), so a listing is placed at the center of its city.
// The server needs a latitude and longitude to work out the distance to each campus.
class CityCenters {
  static const _centers = {
    'Beirut': (33.8938, 35.5018),
    'Hadath': (33.8281, 35.5333),
    'Jbeil': (34.1230, 35.6519),
    'Tripoli': (34.4367, 35.8497),
    'Saida': (33.5631, 35.3689),
    'Zahle': (33.8497, 35.9023),
  };

  static (double, double)? of(String? city) => _centers[city];
}
