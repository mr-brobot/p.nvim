if vim.g.loaded_p then
	return
end
vim.g.loaded_p = true

vim.filetype.add({
	extension = {
		p = function(_, bufnr)
			local lines = vim.api.nvim_buf_get_lines(bufnr, 0, 50, false)
			local text = table.concat(lines, "\n")
			if
				text:match("%f[%w]machine%f[%W]")
				or text:match("%f[%w]event%f[%W]")
				or text:match("%f[%w]spec%f[%W]")
				or text:match("%f[%w]sends%f[%W]")
				or text:match("%f[%w]receives%f[%W]")
			then
				return "p"
			end
		end,
		pproj = "xml",
	},
})

vim.api.nvim_create_autocmd("User", {
	pattern = "TSUpdate",
	callback = function()
		local parsers = require("nvim-treesitter.parsers")
		parsers.p = {
			install_info = {
				url = "https://github.com/mr-brobot/p.nvim",
				location = "tree-sitter",
			},
		}
	end,
})
