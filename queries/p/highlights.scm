; highlights.scm — Stub for tree-sitter-p
; Full highlight queries will be written in Phase 1.3

; Keywords — structural
[
  "machine"
  "spec"
  "state"
  "event"
  "eventset"
  "interface"
  "type"
  "enum"
  "module"
  "test"
  "implementation"
  "fun"
  "pure"
  "var"
  "param"
] @keyword

; Keywords — control flow
[
  "if"
  "else"
  "while"
  "foreach"
  "in"
  "return"
  "break"
  "continue"
  "goto"
  "receive"
  "case"
] @keyword.control

; Keywords — actions
[
  "send"
  "raise"
  "announce"
  "new"
  "print"
  "assert"
  "assume"
  "entry"
  "exit"
  "on"
  "do"
  "with"
  "defer"
  "ignore"
] @keyword

; Keywords — specification
[
  "invariant"
  "axiom"
  "forall"
  "exists"
  "requires"
  "ensures"
  "Proof"
  "prove"
  "using"
  "Lemma"
  "Theorem"
  "init-condition"
] @keyword

; Keywords — module system
[
  "compose"
  "union"
  "hidee"
  "hidei"
  "rename"
  "assert"
  "main"
  "refines"
  "observes"
  "receives"
  "sends"
  "creates"
] @keyword

; State modifiers
(start_modifier) @keyword.modifier
(temperature_modifier) @keyword.modifier

; Type keywords
(primitive_type) @type.builtin
[
  "seq"
  "set"
  "map"
] @type.builtin

; Cast keywords
[
  "as"
  "to"
] @keyword.operator

; Operators
[
  "+"
  "-"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "&&"
  "||"
  "!"
  "==>"
  "<==>"
  "="
  "+="
  "-="
  "->"
] @operator

; Nondeterminism
(nondet_expression) @variable.builtin
(fairnondet_expression) @variable.builtin

; Delimiters
[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ";"
  ","
  "."
  ":"
  "::"
] @punctuation.delimiter

; Literals
(integer_literal) @number
(float_literal) @number.float
(boolean_literal) @boolean
(null_literal) @constant.builtin
(string_literal) @string
(this_expression) @variable.builtin
(halt_expression) @constant.builtin
(halt_event) @constant.builtin

; Comments
(line_comment) @comment
(block_comment) @comment

; Identifiers in context
(impl_machine_declaration name: (identifier) @type.definition)
(spec_machine_declaration name: (identifier) @type.definition)
(state_declaration name: (identifier) @label)
(event_declaration name: (identifier) @type.definition)
(event_set_declaration name: (identifier) @type.definition)
(interface_declaration name: (identifier) @type.definition)
(type_definition name: (identifier) @type.definition)
(foreign_type_definition name: (identifier) @type.definition)
(enum_type_definition name: (identifier) @type.definition)
(fun_declaration name: (identifier) @function)
(foreign_fun_declaration name: (identifier) @function)
(pure_declaration name: (identifier) @function)
(fun_call_expression function: (identifier) @function.call)
(fun_call_statement function: (identifier) @function.call)
(fun_param name: (identifier) @variable.parameter)
(var_declaration (identifier_list (identifier) @variable))
(state_name (identifier) @label)
(named_type (identifier) @type)

; Keyword functions
[
  "keys"
  "values"
  "sizeof"
  "default"
  "choose"
  "format"
  "is"
] @function.builtin
