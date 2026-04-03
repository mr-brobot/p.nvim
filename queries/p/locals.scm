; locals.scm — Stub for tree-sitter-p

; Scopes
(source_file) @local.scope
(function_body) @local.scope
(machine_body) @local.scope

; Definitions
(fun_declaration name: (identifier) @local.definition)
(foreign_fun_declaration name: (identifier) @local.definition)
(pure_declaration name: (identifier) @local.definition)
(var_declaration (identifier_list (identifier) @local.definition))
(fun_param name: (identifier) @local.definition)
(impl_machine_declaration name: (identifier) @local.definition)
(spec_machine_declaration name: (identifier) @local.definition)
(event_declaration name: (identifier) @local.definition)
(type_definition name: (identifier) @local.definition)
(foreign_type_definition name: (identifier) @local.definition)
(state_declaration name: (identifier) @local.definition)

; References
(identifier_expression (identifier) @local.reference)
(named_type (identifier) @local.reference)
(state_name (identifier) @local.reference)
