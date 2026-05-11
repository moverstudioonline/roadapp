import 'package:flutter/material.dart';
import '../../models/driver_vehicle.dart';
import '../../theme/driver_ui.dart';
import 'driver_section.dart';

class DriverFleetPanel extends StatefulWidget {
  final List<DriverVehicle> vehicles;
  final String? activeVehicleId;
  final bool busy;
  final Future<void> Function(String vehicleId) onSelect;
  final Future<void> Function({
    required String brand,
    required String plate,
    required double capacityKg,
  }) onCreate;

  const DriverFleetPanel({
    super.key,
    required this.vehicles,
    required this.activeVehicleId,
    required this.busy,
    required this.onSelect,
    required this.onCreate,
  });

  @override
  State<DriverFleetPanel> createState() => _DriverFleetPanelState();
}

class _DriverFleetPanelState extends State<DriverFleetPanel> {
  final _brandController = TextEditingController();
  final _plateController = TextEditingController();
  final _capacityController = TextEditingController();
  bool _showAddForm = false;
  bool _submitting = false;
  String? _error;

  @override
  void dispose() {
    _brandController.dispose();
    _plateController.dispose();
    _capacityController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final capacity = double.tryParse(_capacityController.text.replaceAll(',', '.'));
    if (_brandController.text.trim().isEmpty ||
        _plateController.text.trim().isEmpty ||
        capacity == null ||
        capacity <= 0) {
      setState(() => _error = 'Попълнете марка, рег. номер и товароносимост.');
      return;
    }

    setState(() {
      _error = null;
      _submitting = true;
    });

    try {
      await widget.onCreate(
        brand: _brandController.text.trim(),
        plate: _plateController.text.trim().toUpperCase(),
        capacityKg: capacity,
      );
      _brandController.clear();
      _plateController.clear();
      _capacityController.clear();
      setState(() => _showAddForm = false);
    } catch (error) {
      setState(() => _error = error.toString());
    } finally {
      setState(() => _submitting = false);
    }
  }

  DriverVehicle? _activeVehicle() {
    final activeVehicleId = widget.activeVehicleId;
    if (activeVehicleId == null) {
      return null;
    }

    for (final vehicle in widget.vehicles) {
      if (vehicle.id == activeVehicleId) {
        return vehicle;
      }
    }

    return null;
  }

  @override
  Widget build(BuildContext context) {
    final activeVehicle = _activeVehicle();

    return DriverSection(
      label: 'АВТОПАРК',
      title: 'Избери автомобил',
      subtitle: 'Избери активен автомобил от списъка. Нов камион се добавя от бутона по-долу.',
      child: Column(
        children: [
          if (_error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(_error!, style: const TextStyle(color: Colors.redAccent)),
            ),
          if (activeVehicle != null)
            _ActiveVehicleSummary(vehicle: activeVehicle)
          else if (widget.vehicles.isNotEmpty)
            Container(
              width: double.infinity,
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: DriverUi.busy.withOpacity(0.12),
                borderRadius: DriverUi.controlRadius,
                border: Border.all(color: DriverUi.busy.withOpacity(0.45)),
              ),
              child: const Text(
                'Няма избран активен автомобил. Изберете камион от списъка по-долу.',
                style: TextStyle(color: Color(0xFFFFD27A), fontSize: 14),
              ),
            ),
          if (widget.vehicles.isEmpty)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                borderRadius: DriverUi.controlRadius,
                border: Border.all(color: DriverUi.border, style: BorderStyle.solid),
              ),
              child: const Text('Все още няма въведени автомобили.', style: TextStyle(color: DriverUi.muted)),
            )
          else
            ...widget.vehicles.map((vehicle) {
              final selected = vehicle.id == widget.activeVehicleId;
              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Material(
                  color: selected ? DriverUi.accent.withOpacity(0.18) : Colors.black26,
                  borderRadius: DriverUi.controlRadius,
                  child: InkWell(
                    onTap: widget.busy || _submitting ? null : () => widget.onSelect(vehicle.id),
                    borderRadius: DriverUi.controlRadius,
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        borderRadius: DriverUi.controlRadius,
                        border: Border.all(
                          color: selected ? DriverUi.accent : DriverUi.border,
                          width: selected ? 1.5 : 1,
                        ),
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  vehicle.brand,
                                  style: TextStyle(
                                    color: selected ? Colors.white : const Color(0xFFE2E8F0),
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  '${vehicle.plate} · ${_formatCapacity(vehicle.capacityKg)}',
                                  style: TextStyle(
                                    color: selected ? const Color(0xFFE2E8F0) : DriverUi.muted,
                                    fontSize: 14,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                            decoration: BoxDecoration(
                              color: selected ? DriverUi.accent.withOpacity(0.2) : Colors.transparent,
                              borderRadius: BorderRadius.circular(999),
                              border: Border.all(
                                color: selected ? DriverUi.accent : DriverUi.border,
                              ),
                            ),
                            child: Text(
                              selected ? 'Активен' : 'Избери',
                              style: TextStyle(
                                color: selected ? DriverUi.accentSoft : DriverUi.muted,
                                fontWeight: FontWeight.w600,
                                fontSize: 12,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            }),
          const SizedBox(height: 8),
          OutlinedButton(
            onPressed: () => setState(() => _showAddForm = !_showAddForm),
            style: OutlinedButton.styleFrom(
              minimumSize: const Size.fromHeight(48),
              side: const BorderSide(color: DriverUi.border),
              shape: const RoundedRectangleBorder(borderRadius: DriverUi.controlRadius),
            ),
            child: Text(_showAddForm ? 'Скрий формата' : 'Добави нов автомобил'),
          ),
          if (_showAddForm) ...[
            const SizedBox(height: 12),
            _field('Марка', _brandController),
            const SizedBox(height: 12),
            _field('Регистрационен номер', _plateController),
            const SizedBox(height: 12),
            _field('Товароносимост (кг)', _capacityController, keyboardType: TextInputType.number),
            const SizedBox(height: 12),
            FilledButton(
              onPressed: widget.busy || _submitting ? null : _submit,
              style: FilledButton.styleFrom(
                minimumSize: const Size.fromHeight(48),
                backgroundColor: DriverUi.accent,
                foregroundColor: DriverUi.background,
                shape: const RoundedRectangleBorder(borderRadius: DriverUi.controlRadius),
              ),
              child: Text(_submitting ? 'Добавяне...' : 'Запази автомобила'),
            ),
          ],
        ],
      ),
    );
  }

  Widget _field(String label, TextEditingController controller, {TextInputType? keyboardType}) {
    return TextField(
      controller: controller,
      keyboardType: keyboardType,
      style: const TextStyle(color: Colors.white),
      decoration: InputDecoration(
        labelText: label,
        labelStyle: const TextStyle(color: DriverUi.muted),
        filled: true,
        fillColor: Colors.black26,
        border: OutlineInputBorder(borderRadius: DriverUi.controlRadius),
        enabledBorder: OutlineInputBorder(
          borderRadius: DriverUi.controlRadius,
          borderSide: const BorderSide(color: DriverUi.border),
        ),
      ),
    );
  }

  String _formatCapacity(double? capacityKg) {
    if (capacityKg == null) return '—';
    return '${capacityKg.toStringAsFixed(0)} кг';
  }
}

class _ActiveVehicleSummary extends StatelessWidget {
  final DriverVehicle vehicle;

  const _ActiveVehicleSummary({required this.vehicle});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: DriverUi.accent.withOpacity(0.15),
        borderRadius: DriverUi.controlRadius,
        border: Border.all(color: DriverUi.accent, width: 1.5),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'АКТИВЕН АВТОМОБИЛ',
            style: TextStyle(
              color: DriverUi.accentSoft,
              fontSize: 11,
              letterSpacing: 2,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            vehicle.brand,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 18,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            '${vehicle.plate} · ${_formatCapacity(vehicle.capacityKg)}',
            style: const TextStyle(color: Color(0xFFE2E8F0), fontSize: 14),
          ),
        ],
      ),
    );
  }

  String _formatCapacity(double? capacityKg) {
    if (capacityKg == null) return '—';
    return '${capacityKg.toStringAsFixed(0)} кг';
  }
}
