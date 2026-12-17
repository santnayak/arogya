# F004 — Delete health record

**Status:** Draft  
**Milestone:** Initial backend MVP  
**Depends on:** F001, F002, F003  
**Related:** [Data model: deletion](../../docs/data-model.md)

## Goal

As a user, I want to explicitly delete a specific measurement or symptom so that I can remove an unwanted observation from my health history.

## Scope

Delete one identified record. No bulk deletion, editing, soft deletion, audit history, or undo. This draft proposes permanent database deletion.

## API

```text
DELETE /api/v1/measurements/{id}
DELETE /api/v1/symptoms/{id}
```

- A committed deletion returns HTTP 204 with no response body.
- A well-formed UUID that does not identify a record of the requested entity type returns HTTP 404 with a generic message.
- A malformed UUID returns HTTP 422.
- Deleting an already deleted record returns HTTP 404.
- Entity-specific routes must never delete a record of the other type.
- No collection-wide DELETE endpoint is provided.

Deletion must be transactional. An HTTP 204 response is sent only after commit. A database failure returns a safe error and does not report success.

Deletion removes the live database record; it does not promise removal from independently retained backups. No backup functionality is implemented here.

## Acceptance criteria and tests

1. A created measurement or symptom can be deleted through its matching endpoint.
2. After HTTP 204, the record is absent from the database and timeline, including after restart.
3. Other records remain unchanged.
4. Missing and repeated targets return HTTP 404; malformed identifiers return HTTP 422.
5. Supplying a symptom ID to the measurement route, or vice versa, does not delete the existing record.
6. Simulated persistence failures do not return HTTP 204 and leave the record intact.
7. Responses and logs do not disclose deleted health contents.
