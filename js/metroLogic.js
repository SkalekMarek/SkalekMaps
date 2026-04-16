// Metro Logic for SkalekMaps

window.MetroLogic = (function() {
  let golemioToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NTIxNywiaWF0IjoxNzc2MzY5NjgwLCJleHAiOjExNzc2MzY5NjgwLCJpc3MiOiJnb2xlbWlvIiwianRpIjoiYTg4ZjYyZjktOWQ5NS00MTRjLWIzMWEtNDJiYTg5OTRiMTdmIn0.38yu_ax2eHW3N4EK8jTRTUs-ZoXoLuGvSzL7f_ZAQtg';

  let currentPopup = null;
  let countdownInterval = null;
  let activeStation = null;
  let activeLines = [];
  let activeTheme = 'light';
  
  // Track geometry sources
  const STATION_SOURCE_ID = 'sk-metro-stations-src';
  const TRACK_SOURCE_ID = 'sk-metro-tracks-src';

  return {
    /**
     * Initializes MapLibre images and global events.
     * Call this once when the map is instantiated.
     */
    init: function(map) {
      // Load svg icons
      const icons = [
        { id: 'metro-A', url: 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB3aWR0aD0iMzYiCiAgIGhlaWdodD0iMzYiCiAgIHZpZXdCb3g9IjAgMCAyMTAgMjEwIgogICB2ZXJzaW9uPSIxLjEiCiAgIGlkPSJzdmc1IgogICBpbmtzY2FwZTp2ZXJzaW9uPSIxLjEuMSAoM2JmNWFlMGQyNSwgMjAyMS0wOS0yMCkiCiAgIHNvZGlwb2RpOmRvY25hbWU9Im1ldHJvIEEgMi5zdmciCiAgIHhtbG5zOmlua3NjYXBlPSJodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy9uYW1lc3BhY2VzL2lua3NjYXBlIgogICB4bWxuczpzb2RpcG9kaT0iaHR0cDovL3NvZGlwb2RpLnNvdXJjZWZvcmdlLm5ldC9EVEQvc29kaXBvZGktMC5kdGQiCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHNvZGlwb2RpOm5hbWVkdmlldwogICAgIGlkPSJuYW1lZHZpZXc3IgogICAgIHBhZ2Vjb2xvcj0iI2ZmZmZmZiIKICAgICBib3JkZXJjb2xvcj0iIzY2NjY2NiIKICAgICBib3JkZXJvcGFjaXR5PSIxLjAiCiAgICAgaW5rc2NhcGU6cGFnZXNoYWRvdz0iMiIKICAgICBpbmtzY2FwZTpwYWdlb3BhY2l0eT0iMCIKICAgICBpbmtzY2FwZTpwYWdlY2hlY2tlcmJvYXJkPSIwIgogICAgIGlua3NjYXBlOmRvY3VtZW50LXVuaXRzPSJtbSIKICAgICBzaG93Z3JpZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6em9vbT0iMC41IgogICAgIGlua3NjYXBlOmN4PSIyMDMiCiAgICAgaW5rc2NhcGU6Y3k9Ijc4IgogICAgIGlua3NjYXBlOndpbmRvdy13aWR0aD0iMTkyMCIKICAgICBpbmtzY2FwZTp3aW5kb3ctaGVpZ2h0PSI5NzQiCiAgICAgaW5rc2NhcGU6d2luZG93LXg9Ii0xMSIKICAgICBpbmtzY2FwZTp3aW5kb3cteT0iLTExIgogICAgIGlua3NjYXBlOndpbmRvdy1tYXhpbWl6ZWQ9IjEiCiAgICAgaW5rc2NhcGU6Y3VycmVudC1sYXllcj0ibGF5ZXIxIiAvPgogIDxkZWZzCiAgICAgaWQ9ImRlZnMyIj4KICAgIDxpbmtzY2FwZTpwYXRoLWVmZmVjdAogICAgICAgZWZmZWN0PSJmaWxsZXRfY2hhbWZlciIKICAgICAgIGlkPSJwYXRoLWVmZmVjdDIxMjUiCiAgICAgICBpc192aXNpYmxlPSJ0cnVlIgogICAgICAgbHBldmVyc2lvbj0iMSIKICAgICAgIHNhdGVsbGl0ZXNfcGFyYW09IkYsMCwwLDEsMCwxNi42Njg3NSwwLDEgQCBGLDAsMCwxLDAsMTYuNjY4NzUsMCwxIEAgRiwwLDAsMSwwLDE2LjY2ODc1LDAsMSBAIEYsMCwwLDEsMCwxNi42Njg3NSwwLDEiCiAgICAgICB1bml0PSJweCIKICAgICAgIG1ldGhvZD0iYXV0byIKICAgICAgIG1vZGU9IkYiCiAgICAgICByYWRpdXM9IjYzIgogICAgICAgY2hhbWZlcl9zdGVwcz0iMSIKICAgICAgIGZsZXhpYmxlPSJmYWxzZSIKICAgICAgIHVzZV9rbm90X2Rpc3RhbmNlPSJ0cnVlIgogICAgICAgYXBwbHlfbm9fcmFkaXVzPSJ0cnVlIgogICAgICAgYXBwbHlfd2l0aF9yYWRpdXM9InRydWUiCiAgICAgICBvbmx5X3NlbGVjdGVkPSJmYWxzZSIKICAgICAgIGhpZGVfa25vdHM9ImZhbHNlIiAvPgogIDwvZGVmcz4KICA8ZwogICAgIGlua3NjYXBlOmxhYmVsPSJWcnN0dmEgMSIKICAgICBpbmtzY2FwZTpncm91cG1vZGU9ImxheWVyIgogICAgIGlkPSJsYXllcjEiPgogICAgPHBhdGgKICAgICAgIHN0eWxlPSJmaWxsOiMwMjliNTI7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlLXdpZHRoOjE2Ljg4OTg7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3BhaW50LW9yZGVyOnN0cm9rZSBmaWxsIG1hcmtlcnMiCiAgICAgICBpZD0icmVjdDI5IgogICAgICAgd2lkdGg9IjIxMCIKICAgICAgIGhlaWdodD0iMjEwIgogICAgICAgeD0iMCIKICAgICAgIHk9IjAiCiAgICAgICBpbmtzY2FwZTpwYXRoLWVmZmVjdD0iI3BhdGgtZWZmZWN0MjEyNSIKICAgICAgIGQ9Im0gMTYuNjY4NzUsMCBoIDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgNDUgMCAxIDIxMCwxNi42Njg3NSB2IDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgMTM1IDAgMSAxOTMuMzMxMjUsMjEwIEggMTYuNjY4NzUgQSAxNi42Njg3NSwxNi42Njg3NSA0NSAwIDEgMCwxOTMuMzMxMjUgViAxNi42Njg3NSBBIDE2LjY2ODc1LDE2LjY2ODc1IDEzNSAwIDEgMTYuNjY4NzUsMCBaIgogICAgICAgc29kaXBvZGk6dHlwZT0icmVjdCIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDgwNzYiCiAgICAgICBzdHlsZT0iZmlsbDojZmZmZmZmO2ZpbGwtb3BhY2l0eTowLjk5ODA1NDk4O3N0cm9rZS13aWR0aDoxNztzdHJva2UtbGluZWpvaW46cm91bmQ7cGFpbnQtb3JkZXI6c3Ryb2tlIGZpbGwgbWFya2VycyIKICAgICAgIGQ9Ik0gNjguNDAwNDAyLDMyLjk1IFYgODUuNjUwMTQxIEggMzYuOSBWIDEwMi4zNDk5IGwgNjguMTAwMjQsNzQuNjk5ODMgNjguMDk5NzEsLTc0LjY5OTgzIFYgODUuNjUwMTQxIEggMTQxLjYwMDA3IFYgMzIuOTUgSCAxMjQuMTAwMzYgTCAxMDUuMDAwMjQsNTYuNTUwMTA4IDg1LjkwMDEwOCwzMi45NSBaIG0gMTYuODAwMDA3LDI0LjQ5OTc5NCAxOS43OTk4MzEsMjQuNjAwMDUxIDE5Ljc5OTgyLC0yNC42MDAwNTEgdiA0NC44MDAzNjYgaCAyNS4xMDAyOCBsIC00NC45MDAxLDQ4Ljg5OTg2IC00NC45MDAxMDgsLTQ4Ljg5OTg2IGggMjUuMTAwMjc3IHoiIC8+CiAgPC9nPgo8L3N2Zz4K' },
        { id: 'metro-B', url: 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcKICAgd2lkdGg9IjM2IgogICBoZWlnaHQ9IjM2IgogICB2aWV3Qm94PSIwIDAgMjEwIDIxMCIKICAgdmVyc2lvbj0iMS4xIgogICBpZD0ic3ZnNSIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMS4xLjEgKDNiZjVhZTBkMjUsIDIwMjEtMDktMjApIgogICBzb2RpcG9kaTpkb2NuYW1lPSJtZXRybyBCIDIuc3ZnIgogICB4bWxuczppbmtzY2FwZT0iaHR0cDovL3d3dy5pbmtzY2FwZS5vcmcvbmFtZXNwYWNlcy9pbmtzY2FwZSIKICAgeG1sbnM6c29kaXBvZGk9Imh0dHA6Ly9zb2RpcG9kaS5zb3VyY2Vmb3JnZS5uZXQvRFREL3NvZGlwb2RpLTAuZHRkIgogICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogIDxzb2RpcG9kaTpuYW1lZHZpZXcKICAgICBpZD0ibmFtZWR2aWV3NyIKICAgICBwYWdlY29sb3I9IiNmZmZmZmYiCiAgICAgYm9yZGVyY29sb3I9IiM2NjY2NjYiCiAgICAgYm9yZGVyb3BhY2l0eT0iMS4wIgogICAgIGlua3NjYXBlOnBhZ2VzaGFkb3c9IjIiCiAgICAgaW5rc2NhcGU6cGFnZW9wYWNpdHk9IjAiCiAgICAgaW5rc2NhcGU6cGFnZWNoZWNrZXJib2FyZD0iMCIKICAgICBpbmtzY2FwZTpkb2N1bWVudC11bml0cz0ibW0iCiAgICAgc2hvd2dyaWQ9ImZhbHNlIgogICAgIGlua3NjYXBlOnpvb209IjEuMDAyODQ1NyIKICAgICBpbmtzY2FwZTpjeD0iNjUyLjY0Mjc3IgogICAgIGlua3NjYXBlOmN5PSIzODguODkzMzMiCiAgICAgaW5rc2NhcGU6d2luZG93LXdpZHRoPSIxOTIwIgogICAgIGlua3NjYXBlOndpbmRvdy1oZWlnaHQ9Ijk3NCIKICAgICBpbmtzY2FwZTp3aW5kb3cteD0iLTExIgogICAgIGlua3NjYXBlOndpbmRvdy15PSItMTEiCiAgICAgaW5rc2NhcGU6d2luZG93LW1heGltaXplZD0iMSIKICAgICBpbmtzY2FwZTpjdXJyZW50LWxheWVyPSJsYXllcjEiIC8+CiAgPGRlZnMKICAgICBpZD0iZGVmczIiPgogICAgPGlua3NjYXBlOnBhdGgtZWZmZWN0CiAgICAgICBlZmZlY3Q9ImZpbGxldF9jaGFtZmVyIgogICAgICAgaWQ9InBhdGgtZWZmZWN0OCIKICAgICAgIGlzX3Zpc2libGU9InRydWUiCiAgICAgICBscGV2ZXJzaW9uPSIxIgogICAgICAgc2F0ZWxsaXRlc19wYXJhbT0iRiwwLDAsMSwwLDE2LjY2ODc1LDAsMSBAIEYsMCwwLDEsMCwxNi42Njg3NSwwLDEgQCBGLDAsMCwxLDAsMTYuNjY4NzUsMCwxIEAgRiwwLDAsMSwwLDE2LjY2ODc1LDAsMSIKICAgICAgIHVuaXQ9InB4IgogICAgICAgbWV0aG9kPSJhdXRvIgogICAgICAgbW9kZT0iRiIKICAgICAgIHJhZGl1cz0iNjMiCiAgICAgICBjaGFtZmVyX3N0ZXBzPSIxIgogICAgICAgZmxleGlibGU9ImZhbHNlIgogICAgICAgdXNlX2tub3RfZGlzdGFuY2U9InRydWUiCiAgICAgICBhcHBseV9ub19yYWRpdXM9InRydWUiCiAgICAgICBhcHBseV93aXRoX3JhZGl1cz0idHJ1ZSIKICAgICAgIG9ubHlfc2VsZWN0ZWQ9ImZhbHNlIgogICAgICAgaGlkZV9rbm90cz0iZmFsc2UiIC8+CiAgPC9kZWZzPgogIDxnCiAgICAgaW5rc2NhcGU6bGFiZWw9IlZyc3R2YSAxIgogICAgIGlua3NjYXBlOmdyb3VwbW9kZT0ibGF5ZXIiCiAgICAgaWQ9ImxheWVyMSI+CiAgICA8cGF0aAogICAgICAgc3R5bGU9ImZpbGw6I0Y5QjIyRDtmaWxsLW9wYWNpdHk6MC45OTgwNTU7c3Ryb2tlLXdpZHRoOjE2Ljg4OTg7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3BhaW50LW9yZGVyOnN0cm9rZSBmaWxsIG1hcmtlcnMiCiAgICAgICBpZD0icmVjdDI5IgogICAgICAgd2lkdGg9IjIxMCIKICAgICAgIGhlaWdodD0iMjEwIgogICAgICAgeD0iMCIKICAgICAgIHk9IjAiCiAgICAgICBpbmtzY2FwZTpwYXRoLWVmZmVjdD0iI3BhdGgtZWZmZWN0OCIKICAgICAgIGQ9Im0gMTYuNjY4NzUsMCBoIDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgNDUgMCAxIDIxMCwxNi42Njg3NSB2IDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgMTM1IDAgMSAxOTMuMzMxMjUsMjEwIEggMTYuNjY4NzUgQSAxNi42Njg3NSwxNi42Njg3NSA0NSAwIDEgMCwxOTMuMzMxMjUgViAxNi42Njg3NSBBIDE2LjY2ODc1LDE2LjY2ODc1IDEzNSAwIDEgMTYuNjY4NzUsMCBaIgogICAgICAgc29kaXBvZGk6dHlwZT0icmVjdCIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDgwNzYiCiAgICAgICBzdHlsZT0iZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eTowLjk5ODA1NTtzdHJva2Utd2lkdGg6MTc7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3BhaW50LW9yZGVyOnN0cm9rZSBmaWxsIG1hcmtlcnMiCiAgICAgICBkPSJNIDY4LjQwMDQwMiwzMi45NSBWIDg1LjY1MDE0MSBIIDM2LjkgdiAxNi42OTk3NTkgbCA2OC4xMDAyNCw3NC42OTk4MyA2OC4wOTk3MSwtNzQuNjk5ODMgViA4NS42NTAxNDEgSCAxNDEuNjAwMDcgViAzMi45NSBIIDEyNC4xMDAzNiBMIDEwNS4wMDAyNCw1Ni41NTAxMDggODUuOTAwMTA4LDMyLjk1IFogbSAxNi44MDAwMDcsMjQuNDk5Nzk0IDE5Ljc5OTgzMSwyNC42MDAwNTEgMTkuNzk5ODIsLTI0LjYwMDA1MSB2IDQ0LjgwMDM2NiBoIDI1LjEwMDI4IGwgLTQ0LjkwMDEsNDguODk5ODYgLTQ0LjkwMDEwOCwtNDguODk5ODYgaCAyNS4xMDAyNzcgeiIgLz4KICA8L2c+Cjwvc3ZnPgo=' },
        { id: 'metro-C', url: 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB3aWR0aD0iMzYiCiAgIGhlaWdodD0iMzYiCiAgIHZpZXdCb3g9IjAgMCAyMTAgMjEwIgogICB2ZXJzaW9uPSIxLjEiCiAgIGlkPSJzdmc1IgogICBpbmtzY2FwZTp2ZXJzaW9uPSIxLjEuMSAoM2JmNWFlMGQyNSwgMjAyMS0wOS0yMCkiCiAgIHNvZGlwb2RpOmRvY25hbWU9Im1ldHJvIEMgMi5zdmciCiAgIHhtbG5zOmlua3NjYXBlPSJodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy9uYW1lc3BhY2VzL2lua3NjYXBlIgogICB4bWxuczpzb2RpcG9kaT0iaHR0cDovL3NvZGlwb2RpLnNvdXJjZWZvcmdlLm5ldC9EVEQvc29kaXBvZGktMC5kdGQiCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHNvZGlwb2RpOm5hbWVkdmlldwogICAgIGlkPSJuYW1lZHZpZXc3IgogICAgIHBhZ2Vjb2xvcj0iI2ZmZmZmZiIKICAgICBib3JkZXJjb2xvcj0iIzY2NjY2NiIKICAgICBib3JkZXJvcGFjaXR5PSIxLjAiCiAgICAgaW5rc2NhcGU6cGFnZXNoYWRvdz0iMiIKICAgICBpbmtzY2FwZTpwYWdlb3BhY2l0eT0iMCIKICAgICBpbmtzY2FwZTpwYWdlY2hlY2tlcmJvYXJkPSIwIgogICAgIGlua3NjYXBlOmRvY3VtZW50LXVuaXRzPSJtbSIKICAgICBzaG93Z3JpZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6em9vbT0iMC41MDE0MjI4MyIKICAgICBpbmtzY2FwZTpjeD0iNDg5LjYwNjc1IgogICAgIGlua3NjYXBlOmN5PSIzMDcuMTI2MDIiCiAgICAgaW5rc2NhcGU6d2luZG93LXdpZHRoPSIxOTIwIgogICAgIGlua3NjYXBlOndpbmRvdy1oZWlnaHQ9Ijk3NCIKICAgICBpbmtzY2FwZTp3aW5kb3cteD0iLTExIgogICAgIGlua3NjYXBlOndpbmRvdy15PSItMTEiCiAgICAgaW5rc2NhcGU6d2luZG93LW1heGltaXplZD0iMSIKICAgICBpbmtzY2FwZTpjdXJyZW50LWxheWVyPSJsYXllcjEiIC8+CiAgPGRlZnMKICAgICBpZD0iZGVmczIiPgogICAgPGlua3NjYXBlOnBhdGgtZWZmZWN0CiAgICAgICBlZmZlY3Q9ImZpbGxldF9jaGFtZmVyIgogICAgICAgaWQ9InBhdGgtZWZmZWN0OCIKICAgICAgIGlzX3Zpc2libGU9InRydWUiCiAgICAgICBscGV2ZXJzaW9uPSIxIgogICAgICAgc2F0ZWxsaXRlc19wYXJhbT0iRiwwLDAsMSwwLDE2LjY2ODc1LDAsMSBAIEYsMCwwLDEsMCwxNi42Njg3NSwwLDEgQCBGLDAsMCwxLDAsMTYuNjY4NzUsMCwxIEAgRiwwLDAsMSwwLDE2LjY2ODc1LDAsMSIKICAgICAgIHVuaXQ9InB4IgogICAgICAgbWV0aG9kPSJhdXRvIgogICAgICAgbW9kZT0iRiIKICAgICAgIHJhZGl1cz0iNjMiCiAgICAgICBjaGFtZmVyX3N0ZXBzPSIxIgogICAgICAgZmxleGlibGU9ImZhbHNlIgogICAgICAgdXNlX2tub3RfZGlzdGFuY2U9InRydWUiCiAgICAgICBhcHBseV9ub19yYWRpdXM9InRydWUiCiAgICAgICBhcHBseV93aXRoX3JhZGl1cz0idHJ1ZSIKICAgICAgIG9ubHlfc2VsZWN0ZWQ9ImZhbHNlIgogICAgICAgaGlkZV9rbm90cz0iZmFsc2UiIC8+CiAgPC9kZWZzPgogIDxnCiAgICAgaW5rc2NhcGU6bGFiZWw9IlZyc3R2YSAxIgogICAgIGlua3NjYXBlOmdyb3VwbW9kZT0ibGF5ZXIiCiAgICAgaWQ9ImxheWVyMSI+CiAgICA8cGF0aAogICAgICAgc3R5bGU9ImZpbGw6I2ZmMDkxNztmaWxsLW9wYWNpdHk6MTtzdHJva2Utd2lkdGg6MTYuODg5ODtzdHJva2UtbGluZWpvaW46cm91bmQ7cGFpbnQtb3JkZXI6c3Ryb2tlIGZpbGwgbWFya2VycyIKICAgICAgIGlkPSJyZWN0MjkiCiAgICAgICB3aWR0aD0iMjEwIgogICAgICAgaGVpZ2h0PSIyMTAiCiAgICAgICB4PSIwIgogICAgICAgeT0iMCIKICAgICAgIGlua3NjYXBlOnBhdGgtZWZmZWN0PSIjcGF0aC1lZmZlY3Q4IgogICAgICAgZD0ibSAxNi42Njg3NSwwIGggMTc2LjY2MjUgQSAxNi42Njg3NSwxNi42Njg3NSA0NSAwIDEgMjEwLDE2LjY2ODc1IHYgMTc2LjY2MjUgQSAxNi42Njg3NSwxNi42Njg3NSAxMzUgMCAxIDE5My4zMzEyNSwyMTAgSCAxNi42Njg3NSBBIDE2LjY2ODc1LDE2LjY2ODc1IDQ1IDAgMSAwLDE5My4zMzEyNSBWIDE2LjY2ODc1IEEgMTYuNjY4NzUsMTYuNjY4NzUgMTM1IDAgMSAxNi42Njg3NSwwIFoiCiAgICAgICBzb2RpcG9kaTp0eXBlPSJyZWN0IiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoODA3NiIKICAgICAgIHN0eWxlPSJmaWxsOiNmZmZmZmY7ZmlsbC1vcGFjaXR5OjAuOTk4MDU0OTg7c3Ryb2tlLXdpZHRoOjE3O3N0cm9rZS1saW5lam9pbjpyb3VuZDtwYWludC1vcmRlcjpzdHJva2UgZmlsbCBtYXJrZXJzIgogICAgICAgZD0iTSA2OC40MDA0MDIsMzIuOTUgViA4NS42NTAxNDEgSCAzNi45IFYgMTAyLjM0OTkgbCA2OC4xMDAyNCw3NC42OTk4MyA2OC4wOTk3MSwtNzQuNjk5ODMgViA4NS42NTAxNDEgSCAxNDEuNjAwMDcgViAzMi45NSBIIDEyNC4xMDAzNiBMIDEwNS4wMDAyNCw1Ni41NTAxMDggODUuOTAwMTA4LDMyLjk1IFogbSAxNi44MDAwMDcsMjQuNDk5Nzk0IDE5Ljc5OTgzMSwyNC42MDAwNTEgMTkuNzk5ODIsLTI0LjYwMDA1MSB2IDQ0LjgwMDM2NiBoIDI1LjEwMDI4IGwgLTQ0LjkwMDEsNDguODk5ODYgLTQ0LjkwMDEwOCwtNDguODk5ODYgaCAyNS4xMDAyNzcgeiIgLz4KICA8L2c+Cjwvc3ZnPgo=' },
        { id: 'metro-AB', url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzNiIgaGVpZ2h0PSIzNiIgdmlld0JveD0iMCAwIDIxMCAyMTAiPgogIDxkZWZzPgogICAgPGNsaXBQYXRoIGlkPSJjbGlwLWxlZnQiPgogICAgICA8cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMTA1IiBoZWlnaHQ9IjIxMCIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGggaWQ9ImNsaXAtcmlnaHQiPgogICAgICA8cmVjdCB4PSIxMDUiIHk9IjAiIHdpZHRoPSIxMDUiIGhlaWdodD0iMjEwIiAvPgogICAgPC9jbGlwUGF0aD4KICA8L2RlZnM+CgogIDxnIGNsaXAtcGF0aD0idXJsKCNjbGlwLWxlZnQpIj4KICAgIDxwYXRoIHN0eWxlPSJmaWxsOiMwMjliNTI7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlLXdpZHRoOjE2Ljg4OTg7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3BhaW50LW9yZGVyOnN0cm9rZSBmaWxsIG1hcmtlcnMiIGQ9Im0gMTYuNjY4NzUsMCBoIDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgNDUgMCAxIDIxMCwxNi42Njg3NSB2IDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgMTM1IDAgMSAxOTMuMzMxMjUsMjEwIEggMTYuNjY4NzUgQSAxNi42Njg3NSwxNi42Njg3NSA0NSAwIDEgMCwxOTMuMzMxMjUgViAxNi42Njg3NSBBIDE2LjY2ODc1LDE2LjY2ODc1IDEzNSAwIDEgMTYuNjY4NzUsMCBaIiAvPgogICAgPHBhdGggc3R5bGU9ImZpbGw6I2ZmZmZmZjtmaWxsLW9wYWNpdHk6MC45OTgwNTQ5ODtzdHJva2Utd2lkdGg6MTc7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3BhaW50LW9yZGVyOnN0cm9rZSBmaWxsIG1hcmtlcnMiIGQ9Ik0gNjguNDAwNDAyLDMyLjk1IFYgODUuNjUwMTQxIEggMzYuOSBWIDEwMi4zNDk5IGwgNjguMTAwMjQsNzQuNjk5ODMgNjguMDk5NzEsLTc0LjY5OTgzIFYgODUuNjUwMTQxIEggMTQxLjYwMDA3IFYgMzIuOTUgSCAxMjQuMTAwMzYgTCAxMDUuMDAwMjQsNTYuNTUwMTA4IDg1LjkwMDEwOCwzMi45NSBaIG0gMTYuODAwMDA3LDI0LjQ5OTc5NCAxOS43OTk4MzEsMjQuNjAwMDUxIDE5Ljc5OTgyLC0yNC42MDAwNTEgdiA0NC44MDAzNjYgaCAyNS4xMDAyOCBsIC00NC45MDAxLDQ4Ljg5OTg2IC00NC45MDAxMDgsLTQ4Ljg5OTg2IGggMjUuMTAwMjc3IHoiIC8+CiAgPC9nPgoKICA8ZyBjbGlwLXBhdGg9InVybCgjY2xpcC1yaWdodCkiPgogICAgPHBhdGggc3R5bGU9ImZpbGw6I0Y5QjIyRDtmaWxsLW9wYWNpdHk6MC45OTgwNTU7c3Ryb2tlLXdpZHRoOjE2Ljg4OTg7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3BhaW50LW9yZGVyOnN0cm9rZSBmaWxsIG1hcmtlcnMiIGQ9Im0gMTYuNjY4NzUsMCBoIDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgNDUgMCAxIDIxMCwxNi42Njg3NSB2IDE3Ni42NjI1IEEgMTYuNjY4NzUsMTYuNjY4NzUgMTM1IDAgMSAxOTMuMzMxMjUsMjEwIEggMTYuNjY4NzUgQSAxNi42Njg3NSwxNi42Njg3NSA0NSAwIDEgMCwxOTMuMzMxMjUgViAxNi42Njg3NSBBIDE2LjY2ODc1LDE2LjY2ODc1IDEzNSAwIDEgMTYuNjY4NzUsMCBaIiAvPgogICAgPHBhdGggc3R5bGU9ImZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MC45OTgwNTU7c3Ryb2tlLXdpZHRoOjE3O3N0cm9rZS1saW5lam9pbjpyb3VuZDtwYWludC1vcmRlcjpzdHJva2UgZmlsbCBtYXJrZXJzIiBkPSJNIDY4LjQwMDQwMiwzMi45NSBWIDg1LjY1MDE0MSBIIDM2LjkgdiAxNi42OTk3NTkgbCA2OC4xMDAyNCw3NC42OTk4MyA2OC4wOTk3MSwtNzQuNjk5ODMgViA4NS42NTAxNDEgSCAxNDEuNjAwMDcgViAzMi45NSBIIDEyNC4xMDAzNiBMIDEwNS4wMDAyNCw1Ni41NTAxMDggODUuOTAwMTA4LDMyLjk1IFogbSAxNi44MDAwMDcsMjQuNDk5Nzk0IDE5Ljc5OTgzMSwyNC42MDAwNTEgMTkuNzk5ODIsLTI0LjYwMDA1MSB2IDQ0LjgwMDM2NiBoIDI1LjEwMDI4IGwgLTQ0LjkwMDEsNDguODk5ODYgLTQ0LjkwMDEwOCwtNDguODk5ODYgaCAyNS4xMDAyNzcgeiIgLz4KICA8L2c+Cjwvc3ZnPgo=' },
        { id: 'metro-AC', url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzNiIgaGVpZ2h0PSIzNiIgdmlld0JveD0iMCAwIDIxMCAyMTAiPgogIDxkZWZzPgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJiZy1zcGxpdCIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjUwJSIgc3RvcC1jb2xvcj0iIzAyOWI1MiIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI1MCUiIHN0b3AtY29sb3I9IiNmZjA5MTciIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KCiAgPHBhdGggc3R5bGU9ImZpbGw6dXJsKCNiZy1zcGxpdCk7c3Ryb2tlLXdpZHRoOjE2Ljg4OTg7c3Ryb2tlLWxpbmVqb2luOnJvdW5kIiBkPSJtIDE2LjY2ODc1LDAgaCAxNzYuNjYyNSBBIDE2LjY2ODc1LDE2LjY2ODc1IDQ1IDAgMSAyMTAsMTYuNjY4NzUgdiAxNzYuNjYyNSBBIDE2LjY2ODc1LDE2LjY2ODc1IDEzNSAwIDEgMTkzLjMzMTI1LDIxMCBIIDE2LjY2ODc1IEEgMTYuNjY4NzUsMTYuNjY4NzUgNDUgMCAxIDAsMTkzLjMzMTI1IFYgMTYuNjY4NzUgQSAxNi42Njg3NSwxNi42Njg3NSAxMzUgMCAxIDE2LjY2ODc1LDAgWiIgLz4KICAKICA8cGF0aCBzdHlsZT0iZmlsbDojZmZmZmZmO2ZpbGwtb3BhY2l0eTowLjk5ODA1NDk4O3N0cm9rZS13aWR0aDoxNztzdHJva2UtbGluZWpvaW46cm91bmQ7cGFpbnQtb3JkZXI6c3Ryb2tlIGZpbGwgbWFya2VycyIgZD0iTSA2OC40MDA0MDIsMzIuOTUgViA4NS42NTAxNDEgSCAzNi45IFYgMTAyLjM0OTkgbCA2OC4xMDAyNCw3NC42OTk4MyA2OC4wOTk3MSwtNzQuNjk5ODMgViA4NS42NTAxNDEgSCAxNDEuNjAwMDcgViAzMi45NSBIIDEyNC4xMDAzNiBMIDEwNS4wMDAyNCw1Ni41NTAxMDggODUuOTAwMTA4LDMyLjk1IFogbSAxNi44MDAwMDcsMjQuNDk5Nzk0IDE5Ljc5OTgzMSwyNC42MDAwNTEgMTkuNzk5ODIsLTI0LjYwMDA1MSB2IDQ0LjgwMDM2NiBoIDI1LjEwMDI4IGwgLTQ0LjkwMDEsNDguODk5ODYgLTQ0LjkwMDEwOCwtNDguODk5ODYgaCAyNS4xMDAyNzcgeiIgLz4KPC9zdmc+Cg==' },
        { id: 'metro-BC', url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzNiIgaGVpZ2h0PSIzNiIgdmlld0JveD0iMCAwIDIxMCAyMTAiPgogIDxkZWZzPgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJiZy1zcGxpdCIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjUwJSIgc3RvcC1jb2xvcj0iI0Y5QjIyRCIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI1MCUiIHN0b3AtY29sb3I9IiNmZjA5MTciIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogICAgCiAgICA8Y2xpcFBhdGggaWQ9ImNsaXAtbGVmdCI+CiAgICAgIDxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIxMDUiIGhlaWdodD0iMjEwIiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aCBpZD0iY2xpcC1yaWdodCI+CiAgICAgIDxyZWN0IHg9IjEwNSIgeT0iMCIgd2lkdGg9IjEwNSIgaGVpZ2h0PSIyMTAiIC8+CiAgICA8L2NsaXBQYXRoPgogIDwvZGVmcz4KCiAgPHBhdGggc3R5bGU9ImZpbGw6dXJsKCNiZy1zcGxpdCk7c3Ryb2tlLXdpZHRoOjE2Ljg4OTg7c3Ryb2tlLWxpbmVqb2luOnJvdW5kIiBkPSJtIDE2LjY2ODc1LDAgaCAxNzYuNjYyNSBBIDE2LjY2ODc1LDE2LjY2ODc1IDQ1IDAgMSAyMTAsMTYuNjY4NzUgdiAxNzYuNjYyNSBBIDE2LjY2ODc1LDE2LjY2ODc1IDEzNSAwIDEgMTkzLjMzMTI1LDIxMCBIIDE2LjY2ODc1IEEgMTYuNjY4NzUsMTYuNjY4NzUgNDUgMCAxIDAsMTkzLjMzMTI1IFYgMTYuNjY4NzUgQSAxNi42Njg3NSwxNi42Njg3NSAxMzUgMCAxIDE2LjY2ODc1LDAgWiIgLz4KCiAgPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAtbGVmdCkiPgogICAgPHBhdGggc3R5bGU9ImZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MC45OTgwNTU7c3Ryb2tlLXdpZHRoOjE3O3N0cm9rZS1saW5lam9pbjpyb3VuZDtwYWludC1vcmRlcjpzdHJva2UgZmlsbCBtYXJrZXJzIiBkPSJNIDY4LjQwMDQwMiwzMi45NSBWIDg1LjY1MDE0MSBIIDM2LjkgdiAxNi42OTk3NTkgbCA2OC4xMDAyNCw3NC42OTk4MyA2OC4wOTk3MSwtNzQuNjk5ODMgViA4NS42NTAxNDEgSCAxNDEuNjAwMDcgViAzMi45NSBIIDEyNC4xMDAzNiBMIDEwNS4wMDAyNCw1Ni41NTAxMDggODUuOTAwMTA4LDMyLjk1IFogbSAxNi44MDAwMDcsMjQuNDk5Nzk0IDE5Ljc5OTgzMSwyNC42MDAwNTEgMTkuNzk5ODIsLTI0LjYwMDA1MSB2IDQ0LjgwMDM2NiBoIDI1LjEwMDI4IGwgLTQ0LjkwMDEsNDguODk5ODYgLTQ0LjkwMDEwOCwtNDguODk5ODYgaCAyNS4xMDAyNzcgeiIgLz4KICA8L2c+CgogIDxnIGNsaXAtcGF0aD0idXJsKCNjbGlwLXJpZ2h0KSI+CiAgICA8cGF0aCBzdHlsZT0iZmlsbDojZmZmZmZmO2ZpbGwtb3BhY2l0eTowLjk5ODA1NDk4O3N0cm9rZS13aWR0aDoxNztzdHJva2UtbGluZWpvaW46cm91bmQ7cGFpbnQtb3JkZXI6c3Ryb2tlIGZpbGwgbWFya2VycyIgZD0iTSA2OC40MDA0MDIsMzIuOTUgViA4NS42NTAxNDEgSCAzNi45IFYgMTAyLjM0OTkgbCA2OC4xMDAyNCw3NC42OTk4MyA2OC4wOTk3MSwtNzQuNjk5ODMgViA4NS42NTAxNDEgSCAxNDEuNjAwMDcgViAzMi45NSBIIDEyNC4xMDAzNiBMIDEwNS4wMDAyNCw1Ni41NTAxMDggODUuOTAwMTA4LDMyLjk1IFogbSAxNi44MDAwMDcsMjQuNDk5Nzk0IDE5Ljc5OTgzMSwyNC42MDAwNTEgMTkuNzk5ODIsLTI0LjYwMDA1MSB2IDQ0LjgwMDM2NiBoIDI1LjEwMDI4IGwgLTQ0LjkwMDEsNDguODk5ODYgLTQ0LjkwMDEwOCwtNDguODk5ODYgaCAyNS4xMDAyNzcgeiIgLz4KICA8L2c+Cjwvc3ZnPgo=' }
      ];

      // Bulletproof SVG loading using MapLibre's native missing image handler
      map.on('styleimagemissing', (e) => {
        const id = e.id;
        const iconDef = icons.find(i => i.id === id);
        if (iconDef && !map.hasImage(id)) {
          let img = new Image(36, 36);
          img.onload = () => {
            if (!map.hasImage(id)) {
              map.addImage(id, img);
            }
          };
          img.onerror = (err) => console.error('[MetroLogic] Failed native load for', id, err);
          img.src = iconDef.url;
        }
      });

      // Map Click Handler for Stations
      map.on('click', 'sk-metro-stations-layer', (e) => {
        const feature = e.features[0];
        const name = feature.properties.name;
        // lines needs to be parsed if it's a string from geojson
        let lines = feature.properties.lines;
        if (typeof lines === 'string') {
          lines = JSON.parse(lines);
        }

        // Pass to openPopup which handles state transition safely
        this.openPopup(map, e.lngLat, name, lines);
      });

      // Pointer cursor
      map.on('mouseenter', 'sk-metro-stations-layer', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'sk-metro-stations-layer', () => {
        map.getCanvas().style.cursor = '';
      });

      // Click outside to close
      map.on('click', (e) => {
        // Find if we clicked on a station
        const f = map.queryRenderedFeatures(e.point, { layers: ['sk-metro-stations-layer'] });
        if (f.length === 0 && currentPopup) {
          // If we clicked outside
          // but wait, MapLibre's Popup 'closeOnClick: true' will do this for the popup.
          // We just need to listen to popup close event to clear tracks.
        }
      });
    },

    /**
     * Injects the metro data sources and layers into the CartoDB JSON style.
     * Called during loadTheme().
     */
    injectLayers: function(style, theme) {
      activeTheme = theme;
      if (!window.MetroData) return;

      // Ensure sources are set
      if (!style.sources[STATION_SOURCE_ID]) {
        style.sources[STATION_SOURCE_ID] = {
          type: 'geojson',
          data: window.MetroData.stations
        };
      }
      if (!style.sources[TRACK_SOURCE_ID]) {
        style.sources[TRACK_SOURCE_ID] = {
          type: 'geojson',
          data: {
             type: "FeatureCollection",
             features: [] // Start empty, filled on click
          } // We'll update the data dynamically on the map instance, but we can also set it initially
        };
      }

      // Add Track Highlight Layer
      // We'll insert it before labels so it renders under text
      style.layers.push({
        id: 'sk-metro-track-highlight',
        type: 'line',
        source: TRACK_SOURCE_ID,
        layout: {
          'line-join': 'miter',
          'line-cap': 'round'
        },
        paint: {
          'line-width': 8,
          'line-color': ['get', 'color'],
          'line-opacity': 0.85
        }
      });

      // Add small circles for stations along the highlighted track
      style.layers.push({
        id: 'sk-metro-track-nodes',
        type: 'circle',
        source: TRACK_SOURCE_ID,
        paint: {
          'circle-radius': 4.5,
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#141414' // Will adapt slightly based on theme if needed, but #141414 is fine
        }
      });

      // Add Station Symbol Layer
      style.layers.push({
        id: 'sk-metro-stations-layer',
        type: 'symbol',
        source: STATION_SOURCE_ID,
        minzoom: 15.5,
        layout: {
          'icon-image': [
            'case',
            ['==', ['get', 'name'], 'Můstek'], 'metro-AB',
            ['==', ['get', 'name'], 'Muzeum'], 'metro-AC',
            ['==', ['get', 'name'], 'Florenc'], 'metro-BC',
            ['in', 'A', ['get', 'lines']], 'metro-A',
            ['in', 'B', ['get', 'lines']], 'metro-B',
            ['in', 'C', ['get', 'lines']], 'metro-C',
            'metro-A'
          ],
          'icon-size': [
            'interpolate', ['linear'], ['zoom'],
            13, 0.5,
            16, 1.0,
            19, 1.8
          ],
          'icon-allow-overlap': true,
          'text-field': ['get', 'name'],
          'text-font': ['Roboto Regular', 'Arial Unicode MS Regular'], // Fallbacks
          'text-size': [
            'interpolate', ['linear'], ['zoom'],
            13, 10,
            16, 14,
            19, 21
          ],
          'text-offset': [0, 1.3],
          'text-anchor': 'top',
          'text-allow-overlap': false
        },
        paint: {
          // In Light/Colour mode text is dark, in Dark mode text is strictly #ffffff - Roboto 400
          'text-color': theme === 'dark' ? '#ffffff' : '#111111'
        }
      });
      
      // Update nodes stroke based on theme for better visibility
      if(theme === 'light' || theme === 'colour'){
          let nodesLayer = style.layers.find(l => l.id === 'sk-metro-track-nodes');
          if(nodesLayer) nodesLayer.paint['circle-stroke-color'] = '#ffffff';
      }
    },

    /**
     * Updates the highlighted tracks based on activeLines.
     */
    updateHighlightedTracks: function(map) {
      if (!window.MetroData || !map.getSource(TRACK_SOURCE_ID)) return;
      
      let highlightFeatures = [];
      if (activeLines && activeLines.length > 0) {
        highlightFeatures = window.MetroData.tracks.features.filter(f => 
          activeLines.includes(f.properties.name)
        );
      }
      
      map.getSource(TRACK_SOURCE_ID).setData({
        type: "FeatureCollection",
        features: highlightFeatures
      });
    },

    /**
     * Opens Realtime Popup and fetches Golemio data.
     */
    openPopup: async function(map, lngLat, stationName, lines) {
      // Remove old popup synchronously which fires its 'close' handle and clears old state
      if (currentPopup) {
        currentPopup.remove();
        clearInterval(countdownInterval);
      }

      // Establish new state after old popup is fully demolished
      activeStation = stationName;
      activeLines = lines;
      this.updateHighlightedTracks(map);

      currentPopup = new maplibregl.Popup({
        offset: 16,
        closeButton: true,
        closeOnClick: true,
        className: 'sk-metro-popup ' + activeTheme
      })
      .setLngLat(lngLat)
      .setHTML(`<div class="metro-popup-loading">Načítám tabule...<br/><small>${stationName}</small></div>`)
      .addTo(map);

      // Lock current local popup instance to prevent destroying state on async races
      let thisPopup = currentPopup;
      thisPopup.on('close', () => {
        clearInterval(countdownInterval);
        // Only clear global state if this popup is still the active one
        if (currentPopup === thisPopup) {
          activeStation = null;
          activeLines = [];
          this.updateHighlightedTracks(map);
        }
      });

      // Fetch
      try {
        if (!golemioToken) throw new Error("API token nenalezen! (Možná CORS blokace při použití 'file:///', neo je 'assets/API.txt' prázdný)");
        
        let targetName = stationName;
        // Fix for API matching (some stations might need mapping, e.g., "Hlavní nádraží")
        
        const res = await fetch(`https://api.golemio.cz/v2/pid/departureboards?names=${encodeURIComponent(targetName)}&limit=15`, {
          headers: { 'x-access-token': golemioToken }
        });
        
        if (!res.ok) {
            const errBody = await res.text();
            throw new Error(`API chyba: ${res.status} ${res.statusText} - ${errBody}`);
        }
        
        const data = await res.json();
        const departuresList = data.departures || [];
        const departures = departuresList.filter(d => 
            d.route.type === 1 // Route Type 1 is Metro in GTFS
            // Or use short_name == A, B, C
            || ['A','B','C'].includes(d.route.short_name)
        );

        this.renderPopupContent(stationName, lines, departures);

      } catch (err) {
        console.error("[MetroLogic] Departure api err:", err);
        if(currentPopup && currentPopup.isOpen()){
            let errDetail = err.message;
            if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError") || err.name === "TypeError") {
               errDetail += "<br/><br/>Pravděpodobně Network Error (Lokální file:/// protokol nebo výpadek internetu)";
            }
            currentPopup.setHTML(`
              <div class="metro-popup-error" style="padding:15px; color:#e53e3e;">
                <b style="font-size:14px;">⚠️ Data nedostupná</b><br/>
                <small style="color:inherit; opacity:0.9; margin-top:8px; display:block;">${errDetail}</small>
                <small style="opacity:0.6; margin-top:12px; display:block;">Otevřete konzoli (F12) pro více detailů.</small>
              </div>`);
        }
      }
    },

    renderPopupContent: function(stationName, lines, departures) {
      if (!currentPopup || !currentPopup.isOpen()) return;

      // Group departures by line if transfer, else simple list
      // Format departures and store target timestamps
      let depsRenderContext = departures.slice(0, 6).map(d => {
        let expectedTime = new Date(d.departure_timestamp.predicted || d.departure_timestamp.scheduled);
        let delayMinutes = d.delay.is_available ? d.delay.minutes : 0;
        let isDelayed = delayMinutes > 2;

        return {
          line: d.route.short_name,
          destination: d.trip.headsign,
          timeStr: expectedTime.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }),
          expectedTimeMs: expectedTime.getTime(),
          isDelayed: isDelayed,
          delayMinutes: delayMinutes
        };
      });

      // Update function
      const refreshUI = () => {
        if (!currentPopup || !currentPopup.isOpen()) {
            clearInterval(countdownInterval);
            return;
        }

        const now = Date.now();
        let html = `<div class="metro-departure-board">`;
        html += `<div class="metro-header">${stationName}</div>`;
        
        // If Transfer, we should sort by Line, then time
        // But simply showing them sorted by time with line badge is best.
        depsRenderContext.sort((a,b) => a.expectedTimeMs - b.expectedTimeMs);

        if (depsRenderContext.length === 0) {
            html += `<div class="metro-no-data">Žádné odjezdy v nejbližší době.</div>`;
        } else {
            depsRenderContext.forEach(d => {
                let diffSec = Math.floor((d.expectedTimeMs - now) / 1000);
                if (diffSec < 0) diffSec = 0; // Don't show negative
                
                let mins = Math.floor(diffSec / 60);
                let secs = diffSec % 60;
                let countDownStr = `${mins}:${secs.toString().padStart(2, '0')}`;
                
                if (mins > 59) {
                    countDownStr = `1h+`; // Not typical for metro but fallback
                }

                let lineColor = '';
                if(d.line === 'A') lineColor = '#00A562';
                if(d.line === 'B') lineColor = '#F7BA00';
                if(d.line === 'C') lineColor = '#C1002A';

                html += `
                  <div class="metro-row">
                    <div class="metro-badge" style="background:${lineColor}">${d.line}</div>
                    <div class="metro-dest">${d.destination}</div>
                    <div class="metro-time-stack">
                        <div class="metro-sched">${d.timeStr} ${d.isDelayed ? '<span style="color:#e53e3e">(zpoždění)</span>' : ''}</div>
                        <div class="metro-countdown">${countDownStr}</div>
                    </div>
                  </div>
                `;
            });
        }
        
        html += `</div>`;
        currentPopup.setHTML(html);
      };

      // Ticker
      refreshUI();
      clearInterval(countdownInterval);
      countdownInterval = setInterval(refreshUI, 1000);
    },

    // When theme changes, we can re-apply class to popup
    updateTheme: function(theme) {
       activeTheme = theme;
       if (currentPopup && currentPopup.isOpen()) {
           const el = currentPopup.getElement();
           if(el){
               el.classList.remove('dark', 'light', 'colour');
               el.classList.add(theme);
           }
       }
       if (activeStation) {
           // We might need to re-verify if map sources are intact, map handles style change automatically 
           // but MapLibre clears custom sources during map.setStyle(..., {diff: false}).
           // Because SkalekMaps completely rebuilds json and calls map.setStyle, the sources are injected via loadTheme calls.
           // However, to re-highlight tracks we must wait for idle.
           window.setTimeout(() => {
               this.updateHighlightedTracks(window.mapInstance); // assuming map is accessible
           }, 800);
       }
    }
  };
})();
