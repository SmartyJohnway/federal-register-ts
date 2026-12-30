import { FederalRegisterClient } from '../../src';
import { observedProjections } from '../../src/projections';
const c=observedProjections(new FederalRegisterClient());
async function negative(){
  const doc=await c.documents.find({documentNumber:'x',fields:['effective_on']});
  doc.title;
  c.documents.find({documentNumber:'x',fields:['not_a_field']});
  c.documents.find<'title'>({documentNumber:'x',fields:['effective_on']});
}
