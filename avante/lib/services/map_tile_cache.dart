import 'dart:async';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/painting.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:http/http.dart' as http;
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

class CachedNetworkTileProvider extends TileProvider {
  CachedNetworkTileProvider({
    required this.userAgentPackageName,
    http.Client? httpClient,
  }) : _httpClient = httpClient ?? http.Client();

  final String userAgentPackageName;
  final http.Client _httpClient;
  Directory? _cacheDirectory;

  Future<Directory> _ensureCacheDirectory() async {
    _cacheDirectory ??= Directory(
      p.join((await getApplicationSupportDirectory()).path, 'map_tiles'),
    );
    await _cacheDirectory!.create(recursive: true);
    return _cacheDirectory!;
  }

  @override
  ImageProvider getImage(TileCoordinates coordinates, TileLayer options) {
    final url = getTileUrl(coordinates, options);
    if (!kIsWeb) {
      unawaited(_cacheTile(coordinates, url));
      final file = _cachedFileSync(coordinates);
      if (file != null && file.existsSync()) {
        return FileImage(file);
      }
    }

    return NetworkImage(url);
  }

  File? _cachedFileSync(TileCoordinates coordinates) {
    final cacheDir = _cacheDirectory;
    if (cacheDir == null) {
      return null;
    }

    return File(
      p.join(
        cacheDir.path,
        '${coordinates.z}',
        '${coordinates.x}',
        '${coordinates.y}.png',
      ),
    );
  }

  Future<void> _cacheTile(TileCoordinates coordinates, String url) async {
    final cacheDir = await _ensureCacheDirectory();
    final file = File(
      p.join(
        cacheDir.path,
        '${coordinates.z}',
        '${coordinates.x}',
        '${coordinates.y}.png',
      ),
    );
    if (await file.exists()) {
      return;
    }

    await file.parent.create(recursive: true);
    final response = await _httpClient.get(
      Uri.parse(url),
      headers: {'User-Agent': userAgentPackageName},
    );
    if (response.statusCode == 200) {
      await file.writeAsBytes(response.bodyBytes, flush: true);
    }
  }

  @override
  void dispose() {
    _httpClient.close();
    super.dispose();
  }
}
