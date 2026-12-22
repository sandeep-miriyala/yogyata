using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Services;
using YogyataModel;

/// <summary>
/// Summary description for YogyataWebservices
/// </summary>
[WebService(Namespace = "http://tempuri.org/")]
[WebServiceBinding(ConformsTo = WsiProfiles.BasicProfile1_1)]
// To allow this Web Service to be called from script, using ASP.NET AJAX, uncomment the following line. 
// [System.Web.Script.Services.ScriptService]
public class YogyataWebservices : System.Web.Services.WebService {

    public YogyataWebservices () {

        //Uncomment the following line if using designed components 
        //InitializeComponent(); 
    }

    [WebMethod]
    public string HelloWorld() {
        return "Hello World";
    }


     [WebMethod]
// ReSharper disable InconsistentNaming
     public int insertRecord(string FName, string EmailId, string PhoneNumb, string Address, string CuntryCode, string commnts)
// ReSharper restore InconsistentNaming
    {
	     using (var cont = new YogyataEntities())
        {
            var obj = new FeedBackForm{
	            FirstName = FName,
	            EmailId = EmailId,
	            PhoneNumber = PhoneNumb,
	            Addres = Address,
	            countrycode = CuntryCode,
	            Commments = commnts,
	            insertDate = DateTime.Now
            };
	        cont.AddToFeedBackForms(obj);
            int result = cont.SaveChanges();
            return result;
        }
        }

     [WebMethod]
     public string RecordInserted()
     {
         return "Record  Ineserted Succesfully.....";
     }
    
    }

