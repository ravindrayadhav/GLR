import { Injectable } from '@angular/core';
import { ConfigService } from './config.service';

@Injectable(
  {providedIn: 'root'}
)
export class EndpointsService {

  API_BASE_URL: string;
//access management
URL_GET_ADD_ROLES:string;
URL_GET_LOGIN:string;
URL_GETALL_ROLENAMES_WITH_REPORTS:string;

  URL_GET_SORSINGNALLING_DASHBOARD_DATA:string;
  URL_INSERT_SORSINGNALING_DASHBOARD:String;

  URL_GET_SOR_GENERIC_CONFIGURATION:string;
  URL_INSERT_SOR_GENERIC_CONFIGURATION:string;
  //URL_UPDATE_VPMN_SEARCH_DIALOG_BOX:string;

  URL_GET_IMSI_DETAILS:string;
  URL_DELETE_IMSI_DATA:string;
  URL_EDIT_IMSI_DETAILS:string;
  URL_INSERT_INDIVIDUAL_IMSI_ADDITION:string;
//  URL_INSERT_RANGE_IMSI_ADDITION:string;
  URL_INSERT_INDIVIDUAL_IMSI_UPDATE:string;
  URL_INSERT_RANGE_IMSI_UPDATE:string;
  URL_INSERT_RANGE_IMSI : any;
  URL_GET_IMSI_INDIVIDUAL : string;
  URL_INSERT_IMSI_RANGE_ADDITION:string;
  URL_GET_COUNTRY:string;
  URL_GET_NETWORK:string;
  URL_GET_VPMN_DETAILS:string;
  URL_UPDATE_VPMN_DETAILS:string;
  URL_GET_NODE_DETAILS:string;
  URL_GET_NETWORK_NODE_GT:string;
  URL_GET_NODE_DATA:string;
  URL_UPDATE_NODE_DETAILS:string
  URL_DELETE_NODE_DETAILS:string;
  URL_INSERT_NODE_DATA:string;
  URL_GET_ALL_NETWORK_HPMN:string;
  URL_GET_ALL_VPMN_NETWORK:string;
  URL_DELETE_VPMN_DETAILS_DATA:string;


  URL_GET_SOR_STEERING_CONFIGURATION:string;
  URL_GET_SOR_STEERING_NO_OF_NETWORK:string;
  URL_GET_NO_OF_NETWORKS:string;
  URL_DELETE_STEERING_DATA:string;
  URL_UPDATE_STEERING_CONFIGURATION_DATA:string;
  URL_UPDATE_QoS_PRAMAS_DATA: string;
  URL_GET_2G3G_GPRS_VALUE:string;
  URL_GET_LTE_VALUE:string;
  URL_GET_SOR_STREEING_CONFIGURATION_DATA:any;
  URL_GET_REGION:any;
  URL_GET_QAS_PARAM_VALUE:any;
  URL_GET_ALL_QAS_PARAM_VALUE_ALL_NETWORK:any;
  URL_getRejectCodes2g3gGprs:any;
  URL_getRejectCodes2g3gGsm:any;
  URL_GET_REJECTCODE_LTE : any;

  URL_UPLOAD_SOR_SEETINGS:string;
  URL_READ_SOR_SEETINGS_DATA:string;
  URL_GET_UPLOAD_SOR_STEERING_DATA:any;
  URL_GET_DOWNLOAD_SOR_SEETING_DATA:string;
  URL_DELETE_SOR_SEETING_DATA:string;
  URL_UPDATE_SOR_SEETING_DATA:string;
  URL_GET_SOR_STEERING_DATA:string;

  URL_GET_ALL_IMSI_SOR_TRACER:string;
   URL_GET_UNIQUE_IMSI_SOR_TRACER:string;

  URL_GET_STERRINGeFFECTIVENESS_REPORT:string;
  URL_GET_UNIQUE_ROAMERS_REPORT:string;
  URL_GET_SOR_FAILURE_REASON:string;
  URL_GET_SOR_SINGNALING_REPORT:string;
  URL_GET_SOR_LTE_REPORT:string;
  URL_IMSI_INDIVIDUAL_DELETE: string;
  URL_IMSI_RANGE_DELETE: string;
  URL_IMSI_RANGE_DEL: string;



  URL_GET_HPMN_NETWORK:string;
  URL_GET_VPMN_COUNTRY:string;
  URL_GET_VPMN_NETWORK:string;
  URL_GET_VPMN_MCCMNC:string;

  URL_ADD_ACCESS_MANAGEMENT_USER:string;
  URL_GET_USER:string;
  URL_EDIT_USER:string;
  URL_DELETE_USER :string;

  URL_INSERT_SERVICE_ATTRIBUTE_MANAGEMENT_DATA:string;
  URL_GET_SERVICE_ATTRIBUTE_DATA:string;
  URL_UPDATE_SERVICE_ATTRIBUTE_DETAILS:string;
  URL_DELETE_SERVICE_ATTRIBUTE_DATA:string;

  URL_INSERT_SCHEDULER_SCHEDULE_REPORT:string;
  URL_GET_SCHEDULER_SHOW_REPORT:string;
  URL_UPDATE_SOR_STEERING_MANGAGEMENT_DATA:string;
  URL_UPDATE_SOR_STEERING_MANGAGEMENT_DATA_1:string;
  URL_DEL_SCHEDULER_DATA:any;


  URL_SOR_SIGNLING_REPORT : any;
  URL_SOR_LTE_REPORT : any;
  URL_UNIQUE_ROMERS_REPORT : any;
  URL_SOR_FAILURE_REASON : any;
  URL_STEERING_EFFECTIVNESS_REPORT : any;

  VPMN_ADDITION_DETAILS : any;
  URL_GET_VPMN_NETWORK_UNIQUE_ROMERS : any;
  URL_GET_VPMN_NETWORK_FAILURE_REASON : any;
  URL_GET_VPMN_NETWORK_SIGNALING_REPORT : any;
  URL_GET_VPMN_NETWORK_LTE_REPORTS : any;

  URL_GET_ADD_VPMN_NETWORK : any;
  URL_GET_SOR_SEETINGS_DOWNLOAD_DATA : string;

  URL_GET_USAGE_OVERVIEW_TABLE_DATA : any;
  URL_GET_USAGE_CONFIG_TABLE_DATA : any;
  URL_GET_SERVICE_ATTRIBUTE_VALUE_DATA : any;
  URL_GET_VPMN_DETAILS_DATA : any;
  URL_GET_VPMN_DETAILS_MCC_DETAILS : any;
  URL_INSET_VPMN_MCC_VALUES : any;
  URL_UPDATE_VPMN_MCC_VALUES :any;
  URL_DELETE_MCC_DETAILS : any;
  URL_UPLOAD_IMSI_DATA :any;

  URL_ADD_USAGE_OVERVIEW_TABLE_DATA:any;
  URL_ADD_ALL_USAGE_OVERVIEW_DATA:any;
  URL_UPDATE_USAGE_STEERING_CONFIG:any;
  URL_DELETE_USAGE_STEERING_CONFIG:any;

  URL_GET_IMEI_DATA:any;
  URL_ADD_IMEI_DATA:any;
  URL_EDIT_IMEI_DATA:any;
  URL_DELETE_IMEI_DATA:any;

  URL_GET_IMEI_RANGE_DATA:any;
  URL_ADD_IMEI_RANGE_DATA:any;
  URL_EDIT_IMEI_RANGE_DATA:any;
  URL_DELETE_IMEI_RANGE_DATA:any;

  URL_GET_GT_DATA:any;
  URL_ADD_GT_DATA:any;
  URL_EDIT_GT_DATA:any;
  URL_DELETE_GT_DATA:any;

  URL_GET_GT_RANGE_DATA:any;
  URL_ADD_GT_RANGE_DATA:any;
  URL_EDIT_GT_RANGE_DATA:any;
  URL_DELETE_GT_RANGE_DATA:any;

   URL_GET_MME_DATA:any;
  URL_ADD_MME_DATA:any;
  URL_EDIT_MME_DATA:any;
  URL_DELETE_MME_DATA:any;

  URL_GET_ANTI_STEERING_DATA:any;
  URL_GET_ANTI_STEERING_NETWORK_DATA:any;

  URL_GET_USER_REGISTARTION_DATA:any;
  URL_GET_OVERALL_USER_REGISTARTION_DATA:any;
  URL_GET_VLR_DATA:any;
  URL_GET_SGSN_DATA:any;
  URL_GET_RNA_SWAP_DETECTION_DATA:any;
  URL_GET_IMSI_RETRIVAL_DATA:any;
  URL_GET_ACCIDENTIAL_ROAMER_REPORT:any;
  URL_GET_RNS_2G_3G_DATA:any;
   URL_GET_RNS_4G_DATA:any;
   URL_GET_DETECTION_BY_NETWORK:any;
    URL_GET_TOP_TEN_DETECTION_BY_NETWORK:any;
    URL_GET_GLOBAL_ROAMER_COVERAGE_WORLD_MAP_DATA:any;
    URL_GET_COUNTRY_WISE_GRAPH_DATA:any;
    URL_GET_STEERING_FAILURE_DATA:any;


    URL_GET_GLOBAL_ROAMER_COVERAGE_LINE_DATA:any;
    URL_GET_SOR_STEERING_STATISTICS:any;
    URL_GET_SOR_TRAFFIC_DISTRIBUTION:any;
    URL_GET_MAP_STEERING_FAILURE_COUNT:any;
    URL_GET_LTE_STEERING_FAILURE_COUNT:any;

    URL_UPDATE_SCHEDULER_SHOW_REPORT_DATA:any;
    URL_SENT_EMAIL_API_DATA:any;
    URL_GET_ALL_EMAIL:any;
      URL_getgetRoleTypeDrodownValue: string;
      URL_getReportsBasedOnRoleType:any;
       URL_Update_role: any;
       URL_GET_Role:any;
       URL_get_role_taBLE: string;
       URL_Delete_Tracer: string;
         URL_Get_User: string;
          URL_GET_ALL_USERS: string;
          URL_Add_user: string;
          URL_Edit_role: string;
          URL_Delete_role: string;
           URL_Edit_user: string;
           URL_Add_delete: string;
           URL_GET_GROUP_USER_ID:string;
           URL_ADD_GROUP_USER:any;
           GET_GROUP_VALUE:any;
           URL_ADD_GROUUP_OF_USER:any;
           URL_GET_ALL_GROUP_VALUE:any;
           URL_UPDATE_GROUP:any;
           URL_DELETE_GROUP:any;


           URL_GET_IMSI_PREFIX:any;
    URL_DELETE_IMSI_PREFIX_DATA:any;

    URL_GET_IMSI_RANGE_IDENTITY:any;
    URL_DELETE_IMSI_RANGE_IDENTITY:any;

    URL_GET_IMEI_PREFIX:any;
    URL_DELETE_IMEI_PREFIX:any;

    URL_GET_IMEI_RANGE_IDENTITY:any;
    URL_DELETE_IMEI_RANGE_IDENTITY:any;


    URL_GET_SERVICE_KEY:any;
    URL_DELETE_SERVICE_KEY:any;

    URL_GET_Zoon:any
  get_zone: string;
  add_zone: string;
  URL_GET_Zone_COUNTRY: string;
  get_zone_data: string;
  Add_zone_data: string;
  EditZone_data: string;
  URL_DELETE_ZONE_DETAILS:any
  URL_ZoneNetworks: string;
  URL_HPMN_NETWORK_Auto:any;
  URL_HPMN_NETWORK_Auto_g: string;
  URL_GET_COUNTRY_WISE_GRAPH_DATA2 :any;
    URL_GET_COUNTRY_WISE_GRAPH_DATA3 :any;


  constructor(private configService: ConfigService) {
    this.API_BASE_URL = this.configService.apiBaseUrl;
    // this.IS_PRODUCTION = this.configService.prod;
    //login
    this.URL_GET_LOGIN=this.API_BASE_URL+'AccessManagementNew?reportType=login'
//aceess management
this.URL_GET_ADD_ROLES=this.API_BASE_URL+'AccessManagementNew?reportType=createRole&roleName=weded';
this. URL_GETALL_ROLENAMES_WITH_REPORTS=this.API_BASE_URL+'AccessManagementNew?reportType=getAllRoleNamesWithReports';
this.URL_GET_Role=this.API_BASE_URL+'AccessManagementNew?reportType=getAllRoleNamesWithReports';








    this.URL_GET_SORSINGNALLING_DASHBOARD_DATA = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorSigConf';
    this.URL_INSERT_SORSINGNALING_DASHBOARD = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=saveSorSigConf';
    this.URL_GET_SOR_GENERIC_CONFIGURATION = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorGenConf';
   this.URL_INSERT_SOR_GENERIC_CONFIGURATION = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=saveSorGenConf';
   //this.URL_UPDATE_VPMN_SEARCH_DIALOG_BOX = this.API_BASE_URL + 'VpmnServlet?reportType=insertVpmnDetails';
    this.URL_INSERT_INDIVIDUAL_IMSI_ADDITION = this.API_BASE_URL + 'ImsiServlet?reportType=insertImsiDetails';
  //  this.URL_INSERT_RANGE_IMSI_ADDITION = this.API_BASE_URL + 'ImsiRangeServlet?reportType=insertImsiRange' ImsiRangeServlet?reportType=updateImsiRange
    this.URL_INSERT_INDIVIDUAL_IMSI_UPDATE = this.API_BASE_URL + 'ImsiServlet?reportType=updateImsiDetails'
    this.URL_INSERT_RANGE_IMSI_UPDATE = this.API_BASE_URL + 'ImsiRangeServlet?reportType=updateImsiRange'
    this.URL_INSERT_IMSI_RANGE_ADDITION = this.API_BASE_URL + 'ImsiRangeServlet?reportType=insertImsiRange';
    this.URL_GET_IMSI_DETAILS = this.API_BASE_URL + 'ImsiRangeServlet?reportType=getImsiRange';
    this.URL_GET_IMSI_INDIVIDUAL = this.API_BASE_URL + 'ImsiServlet?reportType=getImsiDetails'
    this.URL_IMSI_INDIVIDUAL_DELETE = this.API_BASE_URL + 'ImsiServlet?reportType=deleteImsiDetails';
    this.URL_IMSI_RANGE_DELETE = this.API_BASE_URL + 'ImsiRangeServlet?reportType=deleteImsiRange'
    this.URL_GET_COUNTRY = this.API_BASE_URL + 'VpmnServlet?reportType=getVpmnCountries';
    this.URL_GET_NETWORK = this.API_BASE_URL + 'VpmnServlet?reportType=getVpmnNetworks'
    this.URL_GET_VPMN_DETAILS = this.API_BASE_URL + 'VpmnServlet?reportType=getVpmnList';
    this.URL_DELETE_IMSI_DATA = this.API_BASE_URL + 'ImsiServlet?reportType=deleteImsiDetails';
    this.URL_EDIT_IMSI_DETAILS = this.API_BASE_URL + 'ImsiServlet?reportType=updateImsiDetails';
    this.URL_UPDATE_VPMN_DETAILS = this.API_BASE_URL + 'VpmnServlet?reportType=insertVpmnDetails';
    this.URL_GET_NODE_DETAILS = this.API_BASE_URL + 'NodeDetailsServlet?reportType=getNodeType';
    this.URL_GET_NETWORK_NODE_GT = this.API_BASE_URL + 'NodeDetailsServlet?reportType=getNodeGT';
    this.URL_GET_NODE_DATA = this.API_BASE_URL + 'NodeDetailsServlet?reportType=getNodeDetails';
    this.URL_UPDATE_NODE_DETAILS = this.API_BASE_URL + 'NodeDetailsServlet?reportType=updateNodeDetails';
    this.URL_DELETE_NODE_DETAILS =this.API_BASE_URL + 'NodeDetailsServlet?reportType=deleteNodeDetails';
    this.URL_INSERT_NODE_DATA = this.API_BASE_URL + 'NodeDetailsServlet?reportType=insertNodeDetails';
    this.URL_GET_ALL_NETWORK_HPMN = this.API_BASE_URL + 'SteerEffReport?reportType=getHpmnList';
    this.URL_GET_ALL_VPMN_NETWORK = this.API_BASE_URL + 'SteerEffReport?reportType=getSteerVpmnNetworks';

    this.URL_GET_SOR_STEERING_CONFIGURATION = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorSteering';
    this.URL_GET_SOR_STEERING_NO_OF_NETWORK = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getNumOfNetworks';
    this.URL_GET_NO_OF_NETWORKS = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getNumOfNetworks';
    this.URL_DELETE_STEERING_DATA = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=deleteSorSteeringConfig';
    this.URL_UPDATE_STEERING_CONFIGURATION_DATA=this.API_BASE_URL + 'SorSteerConfigServlet?reportType=updateSorSteering';
    this.URL_GET_2G3G_GPRS_VALUE = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getRejectCodes2g3gGprs';
    this.URL_GET_LTE_VALUE = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getRejectCodesLte';
    this.URL_GET_SOR_STREEING_CONFIGURATION_DATA = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorGet';
    this.URL_GET_REGION = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getRegion';
    this.URL_GET_QAS_PARAM_VALUE = this.API_BASE_URL + 'ServiceAttribute?reportType=getServiceAttribute';
    this.URL_GET_ALL_QAS_PARAM_VALUE_ALL_NETWORK = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getQosParam';
    this.URL_getRejectCodes2g3gGprs = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getRejectCodes2g3gGprs'
    this.URL_getRejectCodes2g3gGsm = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getRejectCodes2g3gGprs'
    this.URL_UPDATE_QoS_PRAMAS_DATA = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=updateQosParam'
    this.URL_GET_REJECTCODE_LTE = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getRejectCodesLte'

    this.URL_UPLOAD_SOR_SEETINGS = this.API_BASE_URL + 'UploadSorSettingsServlet?'
    this.URL_READ_SOR_SEETINGS_DATA = this.API_BASE_URL + 'ReadExcelServlet';
    this.URL_GET_SOR_SEETINGS_DOWNLOAD_DATA = this.API_BASE_URL + 'ReadExcelServlet?reportType=getUploadedData'
    this.URL_GET_UPLOAD_SOR_STEERING_DATA = this.API_BASE_URL + 'SorSteeringManage?reportType=getSORConfig';
    this.URL_GET_DOWNLOAD_SOR_SEETING_DATA = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorSteeringConf';
    this.URL_DELETE_SOR_SEETING_DATA = this.API_BASE_URL + 'ServiceAttribute?reportType=deleteServiceAttribute';
    this.URL_UPDATE_SOR_SEETING_DATA =this.API_BASE_URL + 'SorSteeringManage?reportType=insertSorSteerManage';
    this.URL_UPDATE_SOR_STEERING_MANGAGEMENT_DATA = this.API_BASE_URL + 'SorSteeringManage?reportType=updateSorConfig';
    this. URL_GET_SOR_STEERING_DATA = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorGet';
    this.URL_DEL_SCHEDULER_DATA = this.API_BASE_URL + 'SchedulerServlet?reportType=deleteScheduler';




    this.URL_GET_ALL_IMSI_SOR_TRACER = this.API_BASE_URL + 'SorTracerServlet?reportType=getSorTracerReport';
    this.URL_GET_UNIQUE_IMSI_SOR_TRACER = this.API_BASE_URL + 'SorTracerServlet?reportType=getUniqueImsiSorTracer';



    this.URL_GET_STERRINGeFFECTIVENESS_REPORT = this.API_BASE_URL + 'SteerEffReport?reportType=getSteerEffReport';
    this.URL_GET_UNIQUE_ROAMERS_REPORT = this.API_BASE_URL +'UniqRoamerReportServlet?reportType=getUniqRoamerReport';
    this.URL_GET_SOR_FAILURE_REASON = this.API_BASE_URL + 'SorFailReasServlet?reportType=getSorFailureReason';
    this.URL_GET_SOR_SINGNALING_REPORT = this.API_BASE_URL + 'SorSignalReportServlet?reportType=getSorSignallingReport';
    this.URL_GET_SOR_LTE_REPORT = this.API_BASE_URL + 'SorLteReportServlet?reportType=getSorLteReport';

    this.URL_GET_HPMN_NETWORK = this.API_BASE_URL + 'SteerEffReport?reportType=getCountryList&type=home';



    this.URL_GET_VPMN_COUNTRY = this.API_BASE_URL + 'SteerEffReport?reportType=getCountryList';
    this.URL_GET_VPMN_NETWORK = this.API_BASE_URL + 'VpmnServlet?reportType=getVpmnNetworks';

    this.URL_ADD_ACCESS_MANAGEMENT_USER= this.API_BASE_URL + 'UserServlet?reportType=createUser';
    this.URL_GET_USER = this.API_BASE_URL +'UserServlet?reportType=getallusers';
    this.URL_EDIT_USER = this.API_BASE_URL + 'UserServlet?reportType=updateUser';
    this.URL_DELETE_USER = this.API_BASE_URL + 'UserServlet?reportType=deleteuser';

    this.URL_INSERT_SERVICE_ATTRIBUTE_MANAGEMENT_DATA = this.API_BASE_URL + 'ServiceAttribute?reportType=insertServiceAttribute';
    this.URL_GET_SERVICE_ATTRIBUTE_DATA = this.API_BASE_URL + 'ServiceAttribute?reportType=getServiceAttribute';
    this.URL_UPDATE_SERVICE_ATTRIBUTE_DETAILS = this.API_BASE_URL + 'ServiceAttribute?reportType=updateServiceAttribute';
    this.URL_DELETE_SERVICE_ATTRIBUTE_DATA = this.API_BASE_URL + 'ServiceAttribute?reportType=deleteServiceAttribute';

    this.URL_INSERT_SCHEDULER_SCHEDULE_REPORT = this.API_BASE_URL + 'SchedulerServlet?reportType=createReportDetail';
    this.URL_GET_SCHEDULER_SHOW_REPORT = this.API_BASE_URL + 'SchedulerServlet?reportType=getScheduler';


    this.URL_SOR_SIGNLING_REPORT = this.API_BASE_URL + 'SorSignalReportServlet?reportType=getVpmnNetworks'
    this.URL_SOR_LTE_REPORT  = this.API_BASE_URL + 'SorLteReportServlet?reportType=getVpmnNetworks'
    this.URL_UNIQUE_ROMERS_REPORT = this.API_BASE_URL + 'UniqRoamerReportServlet?reportType=getVpmnNetworks'
    this.URL_SOR_FAILURE_REASON = this.API_BASE_URL + 'SorFailReasServlet?reportType=getVpmnNetworks'
    this.URL_STEERING_EFFECTIVNESS_REPORT = this.API_BASE_URL + 'SteerEffReport?reportType=getVpmnNetworks'

    this.VPMN_ADDITION_DETAILS = this.API_BASE_URL + 'VpmnServlet?reportType=insertVpmnDetails'

    this.URL_DELETE_VPMN_DETAILS_DATA = this.API_BASE_URL + 'VpmnServlet?reportType=deleteVpmnDetails'
    this.URL_GET_VPMN_NETWORK_UNIQUE_ROMERS = this.API_BASE_URL + 'UniqRoamerReportServlet?reportType=getVpmnNetworks'
    this.URL_GET_VPMN_NETWORK_FAILURE_REASON = this.API_BASE_URL + 'SorFailReasServlet?reportType=getVpmnNetworks'
    this.URL_GET_VPMN_NETWORK_SIGNALING_REPORT = this.API_BASE_URL + 'SorSignalReportServlet?reportType=getVpmnNetworks'
    this.URL_GET_VPMN_NETWORK_LTE_REPORTS =  this.API_BASE_URL + 'SorLteReportServlet?reportType=getVpmnNetworks'

    this.URL_GET_ADD_VPMN_NETWORK = this.API_BASE_URL + 'VpmnServlet?reportType=getAllVpmnNetworks'

    // this.URL_GET_USAGE_OVERVIEW_TABLE_DATA = this.API_BASE_URL + 'DataUsageServlet?reportType=getDataUsage'
    this.URL_GET_USAGE_OVERVIEW_TABLE_DATA = this.API_BASE_URL + 'DataUsageServlet?reportType=fetchUsageConfiguration';
     this.URL_ADD_USAGE_OVERVIEW_TABLE_DATA = this.API_BASE_URL + 'DataUsageServlet?reportType=addUsageConf'
    this.URL_GET_USAGE_CONFIG_TABLE_DATA = this.API_BASE_URL + 'DataUsageServlet?reportType=getDataUsageConf'
    this.URL_INSERT_RANGE_IMSI = this.API_BASE_URL + 'ImsiRangeServlet?reportType=insertImsiRange'
    this.URL_GET_SERVICE_ATTRIBUTE_VALUE_DATA = this.API_BASE_URL + 'ServiceAttribute?reportType=getDistinctServiceAttr'
    this.URL_UPDATE_SOR_STEERING_MANGAGEMENT_DATA_1 = this.API_BASE_URL + 'SorSteeringManage?reportType=updateSorManage'

    this.URL_GET_VPMN_DETAILS_DATA = this.API_BASE_URL + 'VpmnServlet?reportType=getVpmn'
    this.URL_GET_VPMN_DETAILS_MCC_DETAILS  = this.API_BASE_URL + 'VpmnServlet?reportType=getVpmnDetails'
    this.URL_INSET_VPMN_MCC_VALUES = this.API_BASE_URL + 'VpmnServlet?reportType=updateVpmnDetails'
    this.URL_UPDATE_VPMN_MCC_VALUES = this.API_BASE_URL + 'VpmnServlet?reportType=updateVpmnDetails'
    this.URL_DELETE_MCC_DETAILS = this.API_BASE_URL + 'VpmnServlet?reportType=deleteVpmnDetails'
    this.URL_UPLOAD_IMSI_DATA = this.API_BASE_URL + 'ReadExcelServlet?reportType=uploadImsi'
    this.URL_GET_VPMN_MCCMNC =this.API_BASE_URL + 'VpmnServlet?reportType=getMccMnc'
    this.URL_IMSI_RANGE_DEL = this.API_BASE_URL + 'ImsiRangeServlet?reportType=deleteImsiRange';

    this.URL_ADD_ALL_USAGE_OVERVIEW_DATA = this.API_BASE_URL + 'DataUsageServlet?reportType=addDataUsageConf';
    this.URL_UPDATE_USAGE_STEERING_CONFIG = this.API_BASE_URL + 'DataUsageServlet?reportType=updateDataUsageConf';
    this.URL_DELETE_USAGE_STEERING_CONFIG = this.API_BASE_URL + 'DataUsageServlet?reportType=deleteDataUsage';

    this.URL_GET_IMEI_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=getImeiDetails';
    this.URL_ADD_IMEI_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=addImeiDetails';
    this.URL_EDIT_IMEI_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=updateImeiDetails';
    this.URL_DELETE_IMEI_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=deleteImeiDetails';

  this.URL_GET_IMEI_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=getImeiRange';
  this.URL_ADD_IMEI_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=addImeiRange';
  this.URL_EDIT_IMEI_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=updateImeiRange';
  this.URL_DELETE_IMEI_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=deleteImeiRange';

  this.URL_GET_GT_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=getGtDetails';
  this.URL_ADD_GT_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=addGtDetails';
  this.URL_EDIT_GT_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=updateGtDetails';
  this.URL_DELETE_GT_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=deleteGtDetails';

  this.URL_GET_GT_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=getGtRange';
  this.URL_ADD_GT_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=addGtRange';
  this.URL_EDIT_GT_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=updateGtRange';
  this.URL_DELETE_GT_RANGE_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=deleteGtRange';

   this.URL_GET_MME_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=getMmeDetails';
  this.URL_ADD_MME_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=addMmeDetails';
  this.URL_EDIT_MME_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=updateMmeDetails';
  this.URL_DELETE_MME_DATA = this.API_BASE_URL + 'ImeiServlet?reportType=deleteMmeDetails';

  this.URL_GET_ANTI_STEERING_DATA = this.API_BASE_URL + 'AntiSterringServlet?reportType=getAntiSterringDetails';
  this.URL_GET_ANTI_STEERING_NETWORK_DATA = this.API_BASE_URL + 'AntiSterringServlet?reportType=getAntiSterringNetworks';
  this.URL_GET_USER_REGISTARTION_DATA = this.API_BASE_URL + 'RegistrationTimeServlet?reportType=getUserLevelRegistration';
  this.URL_GET_OVERALL_USER_REGISTARTION_DATA = this.API_BASE_URL + 'RegistrationTimeServlet?reportType=getNetworkRegistration';
  this.URL_GET_VLR_DATA = this.API_BASE_URL + 'E164Servlet?reportType=getVLRAddressing';
  this.URL_GET_SGSN_DATA = this.API_BASE_URL + 'E164Servlet?reportType=getSGSNAddressing';
  this.URL_GET_RNA_SWAP_DETECTION_DATA = this.API_BASE_URL + 'RNASwapServlet?reportType=getRNASwapReport';
  this.URL_GET_IMSI_RETRIVAL_DATA = this.API_BASE_URL + 'RegistrationTimeServlet?reportType=ImsiRetrivalDetails';
  this.URL_GET_ACCIDENTIAL_ROAMER_REPORT = this.API_BASE_URL + 'AccidentalServlet?reportType=getAccidentalRoamer';
  this.URL_GET_RNS_2G_3G_DATA = this.API_BASE_URL  + 'RNASwapServlet?reportType=getRNA2G3G';
 this.URL_GET_RNS_4G_DATA = this.API_BASE_URL + 'RNASwapServlet?reportType=getRNA4G';
 this.URL_GET_DETECTION_BY_NETWORK = this.API_BASE_URL + 'E164Servlet?reportType=getE164DetectionByNetwork';
 this.URL_GET_TOP_TEN_DETECTION_BY_NETWORK = this.API_BASE_URL + 'E164Servlet?reportType=getE164DetectionNetworkTopTen';
 this.URL_GET_GLOBAL_ROAMER_COVERAGE_WORLD_MAP_DATA = this.API_BASE_URL + 'GenericSteerServlet?reportType=getActiveUsers';
//  this.URL_GET_COUNTRY_WISE_GRAPH_DATA = this.API_BASE_URL + 'GenericSteerServlet?reportType=getCountryWiseRoamers';
 this.URL_GET_STEERING_FAILURE_DATA = this.API_BASE_URL + 'GenericSteerServlet?reportType=getSteeringFailCount';


this.URL_GET_GLOBAL_ROAMER_COVERAGE_LINE_DATA = this.API_BASE_URL + 'SorSignallingStatistics?reportType=getGlobalRoamerStage';
this.URL_GET_SOR_STEERING_STATISTICS = this.API_BASE_URL + 'SorSignallingStatistics?reportType=getSorStreerStatis';
this.URL_GET_SOR_TRAFFIC_DISTRIBUTION = this.API_BASE_URL + 'SorSignallingStatistics?reportType=getSorTrafficDist';
this.URL_GET_MAP_STEERING_FAILURE_COUNT = this.API_BASE_URL + 'SorSignallingStatistics?reportType=getMapSteerFailCount';
this.URL_GET_LTE_STEERING_FAILURE_COUNT = this.API_BASE_URL + 'SorSignallingStatistics?reportType=getLTESteerFailCount';
this.URL_UPDATE_SCHEDULER_SHOW_REPORT_DATA = this.API_BASE_URL + 'SchedulerServlet?reportType=updateScheduler';
this.URL_SENT_EMAIL_API_DATA = this.API_BASE_URL + 'SendEmailServlet';
this.URL_GET_ALL_EMAIL = this.API_BASE_URL + 'UserServlet?reportType=getActiveEmails';



this.URL_getgetRoleTypeDrodownValue = this.API_BASE_URL + 'AccessManagementNew?reportType=getAllRoleType';
 this.URL_getReportsBasedOnRoleType = this.API_BASE_URL + 'AccessManagementNew?reportType=getReportsBasedOnRoleType';
  this.URL_Update_role = this.API_BASE_URL + 'AccessManagementNew?reportType=createRole';
  // this.URL_GET_Role =   this.API_BASE_URL + 'AccessManagementNew?reportType=getAllRoleNamesWithReports';
   this.URL_get_role_taBLE = this.API_BASE_URL + 'AccessManagementNew?reportType=getAllRoleNamesWithReports';
    this.URL_Delete_Tracer = this.API_BASE_URL + 'TracerManagement?reportType=deleteTrackerRecord';
     this.URL_Get_User = this.API_BASE_URL + 'AccessManagementNew?reportType=getallusers';
     this.URL_GET_ALL_USERS = this.API_BASE_URL + 'AccessManagementNew?reportType=getallusers';
      this.URL_Add_user = this.API_BASE_URL + 'AccessManagementNew?reportType=createUser';
        this.URL_Edit_role = this.API_BASE_URL + 'AccessManagementNew?reportType=updateRole';
         this.URL_Delete_role = this.API_BASE_URL +  'AccessManagementNew?reportType=deleteRole';
           this.URL_Edit_user= this.API_BASE_URL +'AccessManagementNew?reportType=updateUser';
            this.URL_Add_delete = this.API_BASE_URL + 'AccessManagementNew?reportType=deleteuser';
            this.URL_GET_GROUP_USER_ID  = this.API_BASE_URL + 'AccessManagementNew?reportType=getUserDetails';
            this.URL_ADD_GROUP_USER = this.API_BASE_URL + 'AccessManagementNew?reportType=insertGroupDetails';
            this.GET_GROUP_VALUE = this.API_BASE_URL + 'AccessManagementNew?reportType=getAllGroupName';
            this.URL_ADD_GROUUP_OF_USER = this.API_BASE_URL + 'AccessManagementNew?reportType=createUserGroupWise';
            this.URL_GET_ALL_GROUP_VALUE = this.API_BASE_URL + 'AccessManagementNew?reportType=getGroupWiseUsers';
            this.URL_UPDATE_GROUP = this.API_BASE_URL + 'AccessManagementNew?reportType=updateGroupDetails';
            this.URL_DELETE_GROUP = this.API_BASE_URL + 'AccessManagementNew?reportType=deleteGroupDetails';


  this.URL_GET_IMSI_PREFIX = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=getImsiPrefix'
this.URL_DELETE_IMSI_PREFIX_DATA = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=deleteImsiPrefix'

this.URL_GET_IMSI_RANGE_IDENTITY = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=getImsiRange'
this.URL_DELETE_IMSI_RANGE_IDENTITY = this.API_BASE_URL + 'SORDASHBOARD/SubscriberIdentityServlet?reportType=deleteImsiRange'

this.URL_GET_IMEI_PREFIX = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=getImeiPrefix'
this.URL_DELETE_IMEI_PREFIX = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=deleteImeiPrefix'

this.URL_GET_IMEI_RANGE_IDENTITY =this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=getImeiRange'
this.URL_DELETE_IMEI_RANGE_IDENTITY = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=deleteImeiRange'

this.URL_GET_SERVICE_KEY = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=getServiceKey'
this.URL_DELETE_SERVICE_KEY = this.API_BASE_URL + 'SubscriberIdentityServlet?reportType=deleteServiceKey'

this.get_zone = this.API_BASE_URL + 'zone-country-config?reportType=getZones';
this.add_zone = this.API_BASE_URL + 'zone-country-config?operation=createZone&zoneName=';
this.get_zone_data = this.API_BASE_URL + 'zone-country-config?reportType=getCountryOperatorAssignedZones&zoneId=';
this.Add_zone_data = this.API_BASE_URL + 'zone-country-config?operation=AssignCountryOperatorToZone';
this.URL_DELETE_ZONE_DETAILS = this.API_BASE_URL + 'zone-country-config?operation=updateOrgsFromZone&zoneId=';
this.EditZone_data = this.API_BASE_URL + 'zone-country-config?operation=updateOrgsFromZone';
 this.URL_GET_Zone_COUNTRY = this.API_BASE_URL + 'SteerEffReport?reportType=getZoneCountryList';
 this.URL_ZoneNetworks  = this.API_BASE_URL + 'VpmnServlet?reportType=getZoneVpmnNetworks&country=';
this.URL_HPMN_NETWORK_Auto = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorSigConf&hpmn_network=';
this.URL_HPMN_NETWORK_Auto_g = this.API_BASE_URL + 'SorSteerConfigServlet?reportType=getSorGenConf&hpmn_network=';

this.URL_GET_COUNTRY_WISE_GRAPH_DATA = this.API_BASE_URL + 'GenericSteerServlet?reportType=getTop5RoamerDestCount';
 this.URL_GET_COUNTRY_WISE_GRAPH_DATA2 = this.API_BASE_URL + 'GenericSteerServlet?reportType=getTop10RoamerNetworks';
 this.URL_GET_COUNTRY_WISE_GRAPH_DATA3 = this.API_BASE_URL + 'GenericSteerServlet?reportType=getRegDuTSucRedir';
  }
}
