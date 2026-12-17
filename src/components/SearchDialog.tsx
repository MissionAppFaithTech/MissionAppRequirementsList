'use client';

import { useMemo, useState, type KeyboardEvent } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import InputBase from '@mui/material/InputBase';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { search, type SearchEntry } from '@/lib/search';

type Props = { open: boolean; onClose: () => void; onSelect: (anchor: string) => void; index: SearchEntry[] };

export default function SearchDialog({ open, onClose, onSelect, index }: Props) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const results = useMemo(() => search(index, query), [index, query]);

  const choose = (anchor: string) => {
    setQuery('');
    setSelected(0);
    onSelect(anchor);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected((s) => Math.min(s + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (event.key === 'Enter' && results[selected]) {
      event.preventDefault();
      choose(results[selected].anchor);
    }
  };

  const activeId = results[selected] ? `search-result-${results[selected].anchor}` : undefined;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="md"
      aria-labelledby="search-title"
      slotProps={{ paper: { sx: { borderRadius: fullScreen ? 0 : '16px', alignSelf: 'flex-start', mt: { sm: 8 } } } }}
    >
      <Typography id="search-title" component="h2" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        Buscar requisitos
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1, borderBottom: 1, borderColor: 'divider' }}>
        <SearchIcon aria-hidden sx={{ color: 'text.secondary' }} />
        <InputBase
          autoFocus
          fullWidth
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Buscar por código, título ou texto (ex.: 21.4.5, persona, LGPD)"
          inputProps={{
            'aria-label': 'Buscar requisitos',
            role: 'combobox',
            'aria-expanded': results.length > 0,
            'aria-controls': 'search-results',
            'aria-activedescendant': activeId,
            'aria-autocomplete': 'list',
          }}
          sx={{ fontSize: '1.05rem', minHeight: 48 }}
        />
        <IconButton aria-label="Fechar busca" onClick={onClose} sx={{ minWidth: 44, minHeight: 44 }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box sx={{ maxHeight: fullScreen ? 'none' : '60vh', overflowY: 'auto' }}>
        {query.trim() && results.length === 0 && (
          <Typography role="status" sx={{ p: 3, color: 'text.secondary' }}>
            Nenhum requisito encontrado para “{query.trim()}”.
          </Typography>
        )}
        {!query.trim() && (
          <Typography sx={{ p: 3, color: 'text.secondary' }}>
            Digite para buscar em todo o texto dos requisitos. Use ↑ ↓ para navegar e Enter para abrir.
          </Typography>
        )}
        {results.length > 0 && (
          <>
            <Typography role="status" sx={{ px: 2, pt: 1.5, fontSize: '0.8rem', color: 'text.secondary' }}>
              {results.length} resultado{results.length > 1 ? 's' : ''}
            </Typography>
            <List id="search-results" role="listbox" aria-label="Resultados da busca" sx={{ py: 1 }}>
              {results.map((r, i) => (
                <ListItemButton
                  key={r.anchor}
                  id={`search-result-${r.anchor}`}
                  role="option"
                  aria-selected={i === selected}
                  selected={i === selected}
                  onMouseMove={() => setSelected(i)}
                  onClick={() => choose(r.anchor)}
                  sx={{ display: 'block', px: 2, py: 1.25, minHeight: 44 }}
                >
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <Box component="span" sx={{ fontWeight: 700, color: 'accent.main', fontVariantNumeric: 'tabular-nums' }}>
                      {r.code}
                    </Box>
                    <Box component="span" sx={{ fontWeight: 600 }}>
                      {r.title}
                    </Box>
                    {r.parentTitle !== r.title && (
                      <Box component="span" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                        em {r.parentTitle}
                      </Box>
                    )}
                  </Box>
                  {r.snippet.length > 0 && (
                    <Typography component="p" sx={{ mt: 0.5, fontSize: '0.875rem', color: 'text.secondary', lineHeight: 1.5 }}>
                      {r.snippet.map((part, j) =>
                        part.match ? (
                          <Box
                            component="mark"
                            key={j}
                            sx={{ bgcolor: 'var(--mui-palette-accent-main)', color: 'var(--mui-palette-accent-contrastText)', borderRadius: '3px', px: 0.25 }}
                          >
                            {part.text}
                          </Box>
                        ) : (
                          <span key={j}>{part.text}</span>
                        ),
                      )}
                    </Typography>
                  )}
                </ListItemButton>
              ))}
            </List>
          </>
        )}
      </Box>
    </Dialog>
  );
}
