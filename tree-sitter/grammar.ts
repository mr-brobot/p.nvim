/**
 * Tree-sitter grammar for the P programming language.
 * Translated from the official ANTLR4 grammar at p-org/P.
 *
 * @see https://github.com/p-org/P
 * @see https://p-org.github.io/P/
 */

const PREC = {
  IFF: 1,
  IMPLIES: 2,
  OR: 3,
  AND: 4,
  EQUALITY: 5,
  COMPARISON: 6,
  CAST: 7,
  ADDITIVE: 8,
  MULTIPLICATIVE: 9,
  UNARY: 10,
  POSTFIX: 11,
} as const;

function commaSep1(rule: RuleOrLiteral): SeqRule {
  return seq(rule, repeat(seq(',', rule)));
}

function commaSep(rule: RuleOrLiteral): ChoiceRule {
  return optional(commaSep1(rule));
}

export = grammar({
  name: 'p',

  extras: $ => [/\s/, $.line_comment, $.block_comment],

  word: $ => $.identifier,

  supertypes: $ => [
    $._expression,
    $._statement,
    $._top_declaration,
    $._type,
  ],

  inline: $ => [
    $._state_body_item,
    $._machine_entry,
    $._non_default_event,
    $._event_id,
  ],

  conflicts: $ => [
  ],

  rules: {
    // =========================================================
    // Top level
    // =========================================================
    source_file: $ => repeat($._top_declaration),

    _top_declaration: $ => choice(
      $.type_definition,
      $.foreign_type_definition,
      $.enum_type_definition,
      $.event_declaration,
      $.event_set_declaration,
      $.interface_declaration,
      $.impl_machine_declaration,
      $.spec_machine_declaration,
      $.fun_declaration,
      $.foreign_fun_declaration,
      $.pure_declaration,
      $.named_module_declaration,
      $.test_declaration,
      $.implementation_declaration,
      $.global_param_declaration,
      $.invariant_declaration,
      $.invariant_group_declaration,
      $.axiom_declaration,
      $.assume_on_start_declaration,
      $.proof_block_declaration,
    ),

    // =========================================================
    // Identifiers and literals
    // =========================================================
    identifier: _ => /[a-zA-Z_][a-zA-Z0-9_]*/,

    integer_literal: _ => /[0-9]+/,

    boolean_literal: _ => choice('true', 'false'),

    null_literal: _ => 'null',

    string_literal: _ => token(seq(
      '"',
      repeat(choice(
        /[^"\\]+/,
        /\\./,
      )),
      '"',
    )),

    float_literal: $ => choice(
      token(seq(optional(/[0-9]+/), '.', /[0-9]+/)),
      seq('float', '(', $.integer_literal, ',', $.integer_literal, ')'),
    ),

    // =========================================================
    // Types
    // =========================================================
    _type: $ => choice(
      $.seq_type,
      $.set_type,
      $.map_type,
      $.tuple_type,
      $.named_tuple_type,
      $.primitive_type,
      $.named_type,
    ),

    seq_type: $ => seq('seq', '[', $._type, ']'),
    set_type: $ => seq('set', '[', $._type, ']'),
    map_type: $ => seq(
      'map', '[',
      field('key_type', $._type), ',',
      field('value_type', $._type),
      ']',
    ),

    tuple_type: $ => seq('(', $._type, repeat1(seq(',', $._type)), ')'),

    named_tuple_type: $ => seq('(', commaSep1($.type_field), ')'),
    type_field: $ => seq(field('name', $.identifier), ':', $._type),

    primitive_type: _ => choice(
      'bool', 'int', 'float', 'string', 'event', 'machine', 'data', 'any',
    ),

    named_type: $ => $.identifier,

    // =========================================================
    // Type definitions
    // =========================================================
    foreign_type_definition: $ => seq('type', field('name', $.identifier), ';'),

    type_definition: $ => seq(
      'type', field('name', $.identifier), '=', field('type', $._type), ';',
    ),

    enum_type_definition: $ => seq(
      'enum', field('name', $.identifier),
      '{', choice($.enum_element_list, $.numbered_enum_element_list), '}',
    ),

    enum_element_list: $ => commaSep1(field('element', $.identifier)),
    numbered_enum_element_list: $ => commaSep1($.numbered_enum_element),
    numbered_enum_element: $ => seq(
      field('name', $.identifier), '=', field('value', $.integer_literal),
    ),

    // =========================================================
    // Event declarations
    // =========================================================
    event_declaration: $ => seq(
      'event', field('name', $.identifier),
      optional(seq(':', field('payload', $._type))),
      ';',
    ),

    event_set_declaration: $ => seq(
      'eventset', field('name', $.identifier),
      '=', '{', $.event_set_literal, '}', ';',
    ),

    event_set_literal: $ => commaSep1($._non_default_event),
    _non_default_event: $ => choice($.halt_event, $.identifier),
    halt_event: _ => 'halt',

    // =========================================================
    // Interface declarations
    // =========================================================
    interface_declaration: $ => seq(
      'interface', field('name', $.identifier),
      '(', optional(field('payload', $._type)), ')',
      optional(seq('receives', optional($.non_default_event_list))),
      ';',
    ),

    non_default_event_list: $ => commaSep1($._non_default_event),

    // =========================================================
    // Machine declarations
    // =========================================================
    impl_machine_declaration: $ => seq(
      'machine', field('name', $.identifier),
      repeat($.receives_sends),
      $.machine_body,
    ),

    spec_machine_declaration: $ => seq(
      'spec', field('name', $.identifier),
      'observes', $.event_set_literal,
      $.machine_body,
    ),

    receives_sends: $ => choice(
      seq('receives', optional($.event_set_literal), ';'),
      seq('sends', optional($.event_set_literal), ';'),
    ),

    machine_body: $ => seq('{', repeat($._machine_entry), '}'),
    _machine_entry: $ => choice(
      $.var_declaration,
      $.fun_declaration,
      $.foreign_fun_declaration,
      $.state_declaration,
    ),

    var_declaration: $ => seq(
      'var', $.identifier_list, ':', field('type', $._type), ';',
    ),

    identifier_list: $ => commaSep1($.identifier),

    // =========================================================
    // State declarations
    // =========================================================
    state_declaration: $ => seq(
      optional($.start_modifier),
      optional(field('temperature', $.temperature_modifier)),
      'state', field('name', $.identifier),
      '{', repeat($._state_body_item), '}',
    ),

    start_modifier: _ => 'start',
    temperature_modifier: _ => choice('hot', 'cold'),

    _state_body_item: $ => choice(
      $.state_entry,
      $.state_exit,
      $.state_defer,
      $.state_ignore,
      $.on_event_do_action,
      $.on_event_goto_state,
    ),

    state_entry: $ => seq(
      'entry',
      choice(
        $.anon_event_handler,
        seq(field('handler', $.identifier), ';'),
      ),
    ),

    state_exit: $ => seq(
      'exit',
      choice(
        $.no_param_anon_event_handler,
        seq(field('handler', $.identifier), ';'),
      ),
    ),

    state_defer: $ => seq('defer', $.non_default_event_list, ';'),
    state_ignore: $ => seq('ignore', $.non_default_event_list, ';'),

    on_event_do_action: $ => seq(
      'on', $.event_list, 'do',
      choice(
        seq(field('handler', $.identifier), ';'),
        $.anon_event_handler,
      ),
    ),

    on_event_goto_state: $ => seq(
      'on', $.event_list, 'goto', field('target', $.state_name),
      choice(
        ';',
        seq('with', $.anon_event_handler),
        seq('with', field('handler', $.identifier), ';'),
      ),
    ),

    event_list: $ => commaSep1($._event_id),
    _event_id: $ => choice($.null_event, $.halt_event, $.identifier),
    null_event: _ => 'null',
    state_name: $ => $.identifier,

    anon_event_handler: $ => seq(
      optional(seq('(', $.fun_param, ')')),
      $.function_body,
    ),

    no_param_anon_event_handler: $ => $.function_body,

    // =========================================================
    // Function declarations
    // =========================================================
    fun_declaration: $ => seq(
      'fun', field('name', $.identifier),
      '(', optional($.fun_param_list), ')',
      optional(seq(':', field('return_type', $._type))),
      $.function_body,
    ),

    foreign_fun_declaration: $ => seq(
      'fun', field('name', $.identifier),
      '(', optional($.fun_param_list), ')',
      optional(seq(':', field('return_type', $._type))),
      optional(seq('creates', field('interface', $.identifier))),
      repeat(seq('requires', $._expression, ';')),
      repeat(seq('ensures', $._expression, ';')),
      ';',
    ),

    fun_param_list: $ => commaSep1($.fun_param),
    fun_param: $ => seq(field('name', $.identifier), ':', field('type', $._type)),

    function_body: $ => seq('{', repeat($.var_declaration), repeat($._statement), '}'),

    pure_declaration: $ => seq(
      'pure', field('name', $.identifier),
      '(', optional($.fun_param_list), ')',
      ':', field('return_type', $._type),
      optional(seq('=', field('body', $._expression))),
      ';',
    ),

    // =========================================================
    // Statements
    // =========================================================
    _statement: $ => choice(
      $.compound_statement,
      $.assert_statement,
      $.assume_statement,
      $.print_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.assign_statement,
      $.insert_statement,
      $.add_statement,
      $.remove_statement,
      $.while_statement,
      $.foreach_statement,
      $.if_statement,
      $.new_statement,
      $.fun_call_statement,
      $.raise_statement,
      $.send_statement,
      $.announce_statement,
      $.goto_statement,
      $.receive_statement,
      $.empty_statement,
    ),

    compound_statement: $ => seq('{', repeat($._statement), '}'),

    assert_statement: $ => seq(
      'assert', field('assertion', $._expression),
      optional(seq(',', field('message', $._expression))),
      ';',
    ),

    assume_statement: $ => seq(
      'assume', field('assumption', $._expression),
      optional(seq(',', field('message', $._expression))),
      ';',
    ),

    print_statement: $ => seq('print', field('message', $._expression), ';'),
    return_statement: $ => seq('return', optional($._expression), ';'),
    break_statement: _ => seq('break', ';'),
    continue_statement: _ => seq('continue', ';'),

    assign_statement: $ => seq($._lvalue, '=', $._expression, ';'),

    insert_statement: $ => seq(
      $._lvalue, '+=', '(', $._expression, ',', $._expression, ')', ';',
    ),

    add_statement: $ => seq(
      $._lvalue, '+=', '(', $._expression, ')', ';',
    ),

    remove_statement: $ => seq($._lvalue, '-=', $._expression, ';'),

    while_statement: $ => seq('while', '(', $._expression, ')', $._statement),

    foreach_statement: $ => seq(
      'foreach', '(',
      field('item', $.identifier), 'in', field('collection', $._expression),
      ')',
      repeat(seq('invariant', $._expression, ';')),
      field('body', $._statement),
    ),

    if_statement: $ => prec.right(seq(
      'if', '(', $._expression, ')',
      field('then', $._statement),
      optional(seq('else', field('else', $._statement))),
    )),

    new_statement: $ => seq(
      'new', field('interface', $.identifier),
      '(', optional($._rvalue_list), ')', ';',
    ),

    fun_call_statement: $ => seq(
      field('function', $.identifier),
      '(', optional($._rvalue_list), ')', ';',
    ),

    raise_statement: $ => seq(
      'raise', $._expression,
      optional(seq(',', $._rvalue_list)),
      ';',
    ),

    send_statement: $ => seq(
      'send', field('target', $._expression),
      ',', field('event', $._expression),
      optional(seq(',', $._rvalue_list)),
      ';',
    ),

    announce_statement: $ => seq(
      'announce', $._expression,
      optional(seq(',', $._rvalue_list)),
      ';',
    ),

    goto_statement: $ => seq(
      'goto', field('target', $.state_name),
      optional(seq(',', $._rvalue_list)),
      ';',
    ),

    receive_statement: $ => seq('receive', '{', repeat1($.receive_case), '}'),

    empty_statement: _ => ';',

    receive_case: $ => seq('case', $.event_list, ':', $.anon_event_handler),

    // =========================================================
    // Lvalues
    // =========================================================
    _lvalue: $ => choice(
      $.var_lvalue,
      $.named_tuple_lvalue,
      $.tuple_lvalue,
      $.map_or_seq_lvalue,
    ),

    var_lvalue: $ => $.identifier,

    named_tuple_lvalue: $ => prec.left(PREC.POSTFIX,
      seq($._lvalue, '.', field('field', $.identifier)),
    ),

    tuple_lvalue: $ => prec.left(PREC.POSTFIX,
      seq($._lvalue, '.', $.integer_literal),
    ),

    map_or_seq_lvalue: $ => prec.left(PREC.POSTFIX,
      seq($._lvalue, '[', $._expression, ']'),
    ),

    _rvalue_list: $ => commaSep1($._expression),

    // =========================================================
    // Expressions
    // =========================================================
    _expression: $ => choice(
      $.identifier_expression,
      $.integer_literal,
      $.float_literal,
      $.boolean_literal,
      $.null_literal,
      $.string_literal,
      $.this_expression,
      $.halt_expression,
      $.nondet_expression,
      $.fairnondet_expression,
      $.parenthesized_expression,
      $.unnamed_tuple_expression,
      $.named_tuple_expression,
      $.named_tuple_access_expression,
      $.tuple_access_expression,
      $.seq_access_expression,
      $.fun_call_expression,
      $.test_expression,
      $.targets_expression,
      $.inflight_expression,
      $.sent_expression,
      $.unary_expression,
      $.binary_expression,
      $.cast_expression,
      $.new_expression,
      $.choose_expression,
      $.keys_expression,
      $.values_expression,
      $.sizeof_expression,
      $.default_expression,
      $.format_expression,
      $.quantifier_expression,
    ),

    identifier_expression: $ => $.identifier,

    this_expression: _ => 'this',
    halt_expression: _ => 'halt',
    nondet_expression: _ => '$',
    fairnondet_expression: _ => '$$',

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    unnamed_tuple_expression: $ => seq(
      '(',
      choice(
        seq($._expression, ','),
        seq($._expression, repeat1(seq(',', $._expression))),
      ),
      ')',
    ),

    named_tuple_expression: $ => seq(
      '(',
      choice(
        seq($.named_tuple_field, ','),
        seq($.named_tuple_field, repeat1(seq(',', $.named_tuple_field))),
      ),
      ')',
    ),

    named_tuple_field: $ => seq(
      field('name', $.identifier), '=', field('value', $._expression),
    ),

    named_tuple_access_expression: $ => prec.left(PREC.POSTFIX,
      seq($._expression, '.', field('field', $.identifier)),
    ),

    tuple_access_expression: $ => prec.left(PREC.POSTFIX,
      seq($._expression, '.', field('index', $.integer_literal)),
    ),

    seq_access_expression: $ => prec.left(PREC.POSTFIX,
      seq($._expression, '[', field('index', $._expression), ']'),
    ),

    fun_call_expression: $ => prec(PREC.POSTFIX,
      seq(field('function', $.identifier), '(', optional($._rvalue_list), ')'),
    ),

    test_expression: $ => prec.left(PREC.POSTFIX,
      seq($._expression, 'is', field('kind', $.identifier)),
    ),

    targets_expression: $ => prec.left(PREC.POSTFIX,
      seq($._expression, 'targets', $._expression),
    ),

    inflight_expression: $ => prec(PREC.UNARY,
      seq('inflight', $._expression),
    ),

    sent_expression: $ => prec(PREC.UNARY,
      seq('sent', $._expression),
    ),

    unary_expression: $ => prec(PREC.UNARY,
      seq(field('operator', choice('-', '!')), $._expression),
    ),

    binary_expression: $ => {
      const table: [number, RuleOrLiteral][] = [
        [PREC.MULTIPLICATIVE, choice('*', '/', '%')],
        [PREC.ADDITIVE, choice('+', '-')],
        [PREC.COMPARISON, choice('<', '>', '<=', '>=', 'in')],
        [PREC.EQUALITY, choice('==', '!=')],
        [PREC.AND, '&&'],
        [PREC.OR, '||'],
        [PREC.IMPLIES, '==>'],
        [PREC.IFF, '<==>'],
      ];
      return choice(
        ...table.map(([precedence, operator]) =>
          prec.left(precedence, seq(
            field('left', $._expression),
            field('operator', operator),
            field('right', $._expression),
          )),
        ),
      );
    },

    cast_expression: $ => prec.left(PREC.CAST,
      seq($._expression, field('cast', choice('as', 'to')), $._type),
    ),

    new_expression: $ => seq(
      'new', field('interface', $.identifier),
      '(', optional($._rvalue_list), ')',
    ),

    choose_expression: $ => seq('choose', '(', optional($._expression), ')'),

    keys_expression: $ => seq('keys', '(', $._expression, ')'),
    values_expression: $ => seq('values', '(', $._expression, ')'),
    sizeof_expression: $ => seq('sizeof', '(', $._expression, ')'),
    default_expression: $ => seq('default', '(', $._type, ')'),

    format_expression: $ => seq(
      'format', '(', $.string_literal,
      optional(seq(',', $._rvalue_list)),
      ')',
    ),

    quantifier_expression: $ => seq(
      field('quantifier', choice('forall', 'exists')),
      optional('new'),
      '(', $.fun_param_list, ')',
      '::', field('body', $._expression),
    ),

    // =========================================================
    // PVerifier declarations
    // =========================================================
    invariant_declaration: $ => seq(
      'invariant', field('name', $.identifier),
      ':', field('body', $._expression), ';',
    ),

    invariant_group_declaration: $ => seq(
      choice('Lemma', 'Theorem'),
      field('name', $.identifier),
      '{', repeat($.invariant_declaration), '}',
    ),

    axiom_declaration: $ => seq('axiom', field('body', $._expression), ';'),

    assume_on_start_declaration: $ => seq(
      'init-condition', field('body', $._expression), ';',
    ),

    proof_block_declaration: $ => seq(
      'Proof', optional(field('name', $.identifier)),
      '{', repeat($.prove_item), '}',
    ),

    prove_item: $ => seq(
      'prove',
      choice(
        commaSep1($._expression),
        '*',
        'default',
      ),
      optional(seq(
        'using',
        choice(commaSep1($._expression), '*'),
      )),
      optional(seq('except', commaSep1($._expression))),
      ';',
    ),

    global_param_declaration: $ => seq(
      'param', $.identifier_list, ':', field('type', $._type), ';',
    ),

    // =========================================================
    // Module system
    // =========================================================
    _module_expression: $ => choice(
      $.parenthesized_module_expression,
      $.primitive_module_expression,
      $.named_module,
      $.compose_module_expression,
      $.union_module_expression,
      $.hide_events_module_expression,
      $.hide_interfaces_module_expression,
      $.assert_module_expression,
      $.rename_module_expression,
      $.main_machine_module_expression,
    ),

    parenthesized_module_expression: $ => seq('(', $._module_expression, ')'),

    primitive_module_expression: $ => seq(
      '{', commaSep1($.bind_expression), '}',
    ),

    named_module: $ => $.identifier,

    compose_module_expression: $ => prec.left(seq(
      'compose', $._module_expression,
      repeat1(seq(',', $._module_expression)),
    )),

    union_module_expression: $ => prec.left(seq(
      'union', $._module_expression,
      repeat1(seq(',', $._module_expression)),
    )),

    hide_events_module_expression: $ => seq(
      'hidee', $.non_default_event_list, 'in', $._module_expression,
    ),

    hide_interfaces_module_expression: $ => seq(
      'hidei', $.identifier_list, 'in', $._module_expression,
    ),

    assert_module_expression: $ => seq(
      'assert', $.identifier_list, 'in', $._module_expression,
    ),

    rename_module_expression: $ => seq(
      'rename', field('old_name', $.identifier),
      'to', field('new_name', $.identifier),
      'in', $._module_expression,
    ),

    main_machine_module_expression: $ => seq(
      'main', field('machine', $.identifier), 'in', $._module_expression,
    ),

    bind_expression: $ => seq(
      field('machine', $.identifier),
      optional(seq('->', field('interface', $.identifier))),
    ),

    named_module_declaration: $ => seq(
      'module', field('name', $.identifier), '=', $._module_expression, ';',
    ),

    test_declaration: $ => choice(
      // Safety test
      seq(
        'test',
        optional(seq('param', $.test_param)),
        optional(seq('assume', $._expression)),
        optional($.twise),
        field('name', $.identifier),
        '[', 'main', '=', field('main_machine', $.identifier), ']',
        ':', $._module_expression, ';',
      ),
      // Refinement test
      seq(
        'test', field('name', $.identifier),
        '[', 'main', '=', field('main_machine', $.identifier), ']',
        ':', $._module_expression,
        'refines', $._module_expression, ';',
      ),
    ),

    test_param: $ => seq('(', $.param_body, ')'),
    param_body: $ => commaSep1(seq($.identifier, 'in', $.seq_literal)),
    seq_literal: $ => seq('[', commaSep1($.seq_primitive), ']'),
    seq_primitive: $ => choice(
      $.boolean_literal,
      $.integer_literal,
      seq('-', $.integer_literal),
    ),
    twise: $ => choice(
      'pairwise',
      seq('(', $.integer_literal, 'wise', ')'),
    ),

    implementation_declaration: $ => seq(
      'implementation', field('name', $.identifier),
      optional(seq(
        '[', 'main', '=', field('main_machine', $.identifier), ']',
      )),
      ':', $._module_expression, ';',
    ),

    // =========================================================
    // Comments
    // =========================================================
    line_comment: _ => token(seq('//', /[^\r\n]*/)),

    block_comment: _ => token(seq(
      '/*',
      /[^*]*\*+([^/*][^*]*\*+)*/,
      '/',
    )),
  },
});
