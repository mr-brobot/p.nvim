# p.nvim

Neovim plugin for the [P programming language](https://github.com/p-org/P).

## Features

- Tree-sitter grammar with full language coverage (machines, states, events, etc.)
- Syntax highlighting, code folding, indentation, and local scope queries
- Content-based filetype detection for `.p` files (avoids Pascal/Progress conflict)

## Requirements

- Neovim 0.10+
- [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter)

## Install

### lazy.nvim

```lua
{
  "mr-brobot/p.nvim",
  dependencies = { "nvim-treesitter/nvim-treesitter" },
}
```

Then run `:TSInstall p` on first use.
