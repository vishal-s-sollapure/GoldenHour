/**
 * GoldenHour — Incident Business Logic Service
 * Orchestrates incident creation, audit event dispatch, and coordination payloads.
 */

const crypto = require('crypto');
const db = require('../db/database');

function sanitizeText(str, maxLength = 200) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLength).replace(/[<>]/g, '');
}

class IncidentService {
  createIncident(data) {
    const id = `INC-2026-${crypto.randomInt(1000, 10000)}`;
    const now = new Date().toISOString();

    const incident = {
      id,
      status: 'ACTIVE',
      language: data.language || 'en',
      location_lat: data.location_lat !== undefined ? data.location_lat : 12.9716,
      location_lng: data.location_lng !== undefined ? data.location_lng : 77.5946,
      location_address: sanitizeText(data.location_address, 200) || 'MG Road, Indiranagar, Bengaluru',
      created_at: now,
      resolved_at: null
    };

    db.createIncident(incident);

    // Record initial traceable event
    db.addEvent({
      id: `EVT-${Date.now()}`,
      incident_id: id,
      event_type: 'INCIDENT_CREATED',
      details: 'Emergency SOS incident opened by user',
      created_at: now
    });

    return incident;
  }

  getIncidentWithHistory(id) {
    const incident = db.getIncidentById(id);
    if (!incident) return null;
    const events = db.getEventsByIncidentId(id);
    return { incident, events };
  }

  logEvent(incidentId, eventType, details) {
    return db.addEvent({
      id: `EVT-${Date.now()}`,
      incident_id: incidentId,
      event_type: String(eventType).trim().toUpperCase(),
      details: sanitizeText(details, 500),
      created_at: new Date().toISOString()
    });
  }
}

module.exports = new IncidentService();
