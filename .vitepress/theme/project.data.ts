import groups from '../../reference/components.json'
import commands from '../../reference/commands.json'

// Keep the full catalog on the components page. Only the counts go into the homepage bundle.
export default {
  load() {
    return {
      componentCount: groups.reduce((sum, group) => sum + group.items.length, 0),
      commandCount: Object.keys(commands).length,
    }
  },
}
