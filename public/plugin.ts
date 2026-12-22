import type { PluginInitializerContext, CoreSetup, CoreStart, Plugin } from '@kbn/core/public';
import type { Plugin as ExpressionsPublicPlugin } from '@kbn/expressions-plugin/public';
import type { VisualizationsSetup, VisualizationsStart } from '@kbn/visualizations-plugin/public';
import type { FieldFormatsStart } from '@kbn/field-formats-plugin/public';
import type { DataViewsPublicPluginStart } from '@kbn/data-views-plugin/public';
import type { DataPublicPluginStart } from '@kbn/data-plugin/public';
import type { EmbeddableStart } from '@kbn/embeddable-plugin/public';
import type { UiActionsStart } from '@kbn/ui-actions-plugin/public';

import { setFormatService, setNotifications, setSearchService, setVisualization, setDataViewsStart, setThemeService, setHttpService } from './services';

import { enhancedTableVisTypeDefinition } from './enhanced-table-vis';
import { documentTableVisTypeDefinition } from './document-table-vis';
import { getEnhancedTableVisLegacyRenderer, getDocumentTableVisLegacyRenderer } from './vis_legacy_renderer';
import { enhancedTableExpressionFunction, documentTableExpressionFunction } from './data_load/visualization_fn';
import { registerUIActions } from './add_ui_actions';


/** @internal */
export interface TablePluginSetupDependencies {
  expressions: ReturnType<ExpressionsPublicPlugin['setup']>;
  visualizations: VisualizationsSetup;
}

/** @internal */
export interface TablePluginStartDependencies {
  fieldFormats: FieldFormatsStart;
  dataViews: DataViewsPublicPluginStart;
  data: DataPublicPluginStart;
  visualizations: VisualizationsStart;
  embeddable: EmbeddableStart;
  uiActions: UiActionsStart;
}

/** @internal */
export class EnhancedTablePlugin implements Plugin<void, void, TablePluginSetupDependencies, TablePluginStartDependencies> {
  initializerContext: PluginInitializerContext;

  constructor(initializerContext: PluginInitializerContext) {
    this.initializerContext = initializerContext;
  }

  public setup(
    core: CoreSetup<TablePluginStartDependencies>,
    { expressions, visualizations }: TablePluginSetupDependencies
  ) {
    expressions.registerFunction(enhancedTableExpressionFunction);
    expressions.registerRenderer(getEnhancedTableVisLegacyRenderer(core));
    visualizations.createBaseVisualization(enhancedTableVisTypeDefinition());

    expressions.registerFunction(documentTableExpressionFunction);
    expressions.registerRenderer(getDocumentTableVisLegacyRenderer(core));
    visualizations.createBaseVisualization(documentTableVisTypeDefinition());
  }

  public start(
    core: CoreStart,
    deps: TablePluginStartDependencies
  ) {
    setFormatService(deps.fieldFormats);
    setNotifications(core.notifications);
    setSearchService(deps.data.search);
    setDataViewsStart(deps.dataViews);
    setVisualization(deps.visualizations);
    setThemeService(core.theme);
    setHttpService(core.http);

    registerUIActions(deps, enhancedTableVisTypeDefinition, 'EnhancedTable');
    registerUIActions(deps, documentTableVisTypeDefinition, 'DocumentTable');
  }

}
