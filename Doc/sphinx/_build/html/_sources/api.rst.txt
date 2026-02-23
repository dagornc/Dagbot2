API Reference
=============

Discussions
-----------

.. list-table::
   :header-rows: 1
   :widths: 15 30 55

   * - Method
     - Endpoint
     - Description
   * - GET
     - ``/api/v1/discussions``
     - List all discussions (id, title, updated_at)
   * - POST
     - ``/api/v1/discussions/start``
     - Start a new discussion with personas
   * - GET
     - ``/api/v1/discussions/{id}``
     - Get full discussion with messages
   * - PATCH
     - ``/api/v1/discussions/{id}``
     - Rename a discussion
   * - DELETE
     - ``/api/v1/discussions/{id}``
     - Delete a discussion
   * - POST
     - ``/api/v1/discussions/{id}/step``
     - Generate next turn (non-streaming)
   * - POST
     - ``/api/v1/discussions/{id}/step/stream``
     - Generate next turn (SSE streaming)
   * - POST
     - ``/api/v1/discussions/{id}/summary``
     - Generate orchestrator summary
   * - POST
     - ``/api/v1/discussions/{id}/intervene``
     - Inject human message
   * - GET
     - ``/api/v1/discussions/{id}/export``
     - Export (format=md|html, include_summary=true|false)

Personas
--------

.. list-table::
   :header-rows: 1
   :widths: 15 30 55

   * - Method
     - Endpoint
     - Description
   * - GET
     - ``/api/v1/personas/templates``
     - List persona templates (built-in + saved)
   * - POST
     - ``/api/v1/personas/saved``
     - Save a custom persona
   * - DELETE
     - ``/api/v1/personas/saved/{id}``
     - Delete a saved persona

Models & Templates
------------------

.. list-table::
   :header-rows: 1
   :widths: 15 30 55

   * - Method
     - Endpoint
     - Description
   * - GET
     - ``/api/v1/models``
     - List available LLM models (cached)
   * - GET
     - ``/api/v1/debate-templates``
     - List pre-built debate templates
